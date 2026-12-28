import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest, mediaUrl } from '../api.js';

function CategoryEditor({ category, token, setMsg, onChange }) {
  const [name, setName] = useState(category.name);
  const [about, setAbout] = useState(category.about || '');
  const [titles, setTitles] = useState({});

  useEffect(() => {
    setName(category.name);
    setAbout(category.about || '');
    const map = {};
    category.media.forEach((m) => {
      map[m.id] = m.title || '';
    });
    setTitles(map);
  }, [category]);

  async function handleSaveCategory(e) {
    e.preventDefault();
    setMsg('Ho raha hai...');
    const formData = new FormData(e.target);
    const { ok, status, data } = await apiRequest(`/categories/${category.id}`, {
      method: 'PUT',
      body: formData,
      token,
    });
    setMsg(ok ? 'Save ho gaya!' : data.error || 'Kuch galat hua');
    if (ok) {
      e.target.reset();
      onChange();
    } else if (status === 401) {
      onChange(true);
    }
  }

  async function handleDeleteCategory() {
    if (!window.confirm('Pakka delete karna hai?')) return;
    setMsg('Ho raha hai...');
    const { ok, status, data } = await apiRequest(`/categories/${category.id}`, {
      method: 'DELETE',
      token,
    });
    setMsg(ok ? 'Category delete ho gayi' : data.error || 'Kuch galat hua');
    if (ok) onChange();
    else if (status === 401) onChange(true);
  }

  async function handleUploadMedia(e) {
    e.preventDefault();
    setMsg('Upload ho raha hai...');
    const formData = new FormData(e.target);
    const { ok, status, data } = await apiRequest(`/categories/${category.id}/media`, {
      method: 'POST',
      body: formData,
      token,
    });
    setMsg(ok ? 'Upload ho gaya!' : data.error || 'Kuch galat hua');
    if (ok) {
      e.target.reset();
      onChange();
    } else if (status === 401) {
      onChange(true);
    }
  }

  async function handleSaveTitle(mid) {
    setMsg('Ho raha hai...');
    const { ok, status, data } = await apiRequest(`/categories/${category.id}/media/${mid}`, {
      method: 'PUT',
      body: { title: titles[mid] || '' },
      token,
    });
    setMsg(ok ? 'Title save ho gaya!' : data.error || 'Kuch galat hua');
    if (ok) onChange();
    else if (status === 401) onChange(true);
  }

  async function handleDeleteMedia(mid) {
    if (!window.confirm('Pakka delete karna hai?')) return;
    setMsg('Ho raha hai...');
    const { ok, status, data } = await apiRequest(`/categories/${category.id}/media/${mid}`, {
      method: 'DELETE',
      token,
    });
    setMsg(ok ? 'Delete ho gaya' : data.error || 'Kuch galat hua');
    if (ok) onChange();
    else if (status === 401) onChange(true);
  }

  return (
    <details className="box">
      <summary>
        <b>{category.name}</b> ({category.media.length})
      </summary>

      <form className="edit" onSubmit={handleSaveCategory}>
        <input name="name" value={name} onChange={(e) => setName(e.target.value)} />
        <textarea name="about" value={about} onChange={(e) => setAbout(e.target.value)} />
        <label>
          Naya cover <input type="file" name="cover" accept="image/jpeg,image/png,image/webp" />
        </label>
        <div className="row">
          <button className="btn">Save</button>
          <button type="button" className="btn del" onClick={handleDeleteCategory}>
            Category delete
          </button>
        </div>
      </form>

      <form className="up" onSubmit={handleUploadMedia}>
        <p>Photos / videos (ek baar me 20 tak)</p>
        <input
          type="file"
          name="files"
          multiple
          required
          accept="image/jpeg,image/png,image/webp,video/mp4,video/webm"
        />
        <button className="btn">Upload</button>
      </form>

      <div className="thumbs">
        {category.media.map((m) => (
          <div key={m.id}>
            {m.type === 'video' ? (
              <video controls src={mediaUrl(m.url)} />
            ) : (
              <img src={mediaUrl(m.url)} alt="" />
            )}
            <input
              value={titles[m.id] ?? ''}
              onChange={(e) => setTitles((prev) => ({ ...prev, [m.id]: e.target.value }))}
              placeholder="Title"
            />
            <div className="row">
              <button type="button" className="btn" onClick={() => handleSaveTitle(m.id)}>
                Save
              </button>
              <button type="button" className="btn del" onClick={() => handleDeleteMedia(m.id)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </details>
  );
}

export default function Admin() {
  const [token, setToken] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const loadCategories = useCallback(async () => {
    setLoading(true);
    const { ok, data } = await apiRequest('/categories');
    if (ok && Array.isArray(data)) setCategories(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    document.title = 'Admin | Divine Creation';
  }, []);

  async function handleLogin(e) {
    e.preventDefault();
    setMsg('Ho raha hai...');
    const formData = new FormData(e.target);
    const { ok, data } = await apiRequest('/login', {
      method: 'POST',
      body: { password: formData.get('password') },
    });
    if (ok && data.token) {
      setToken(data.token);
      setMsg('');
      e.target.reset();
      loadCategories();
    } else {
      setMsg(data.error || 'Kuch galat hua');
    }
  }

  async function handleLogout() {
    await apiRequest('/logout', { method: 'POST', token });
    setToken('');
    setMsg('');
  }

  async function handleAddCategory(e) {
    e.preventDefault();
    setMsg('Ho raha hai...');
    const formData = new FormData(e.target);
    const { ok, status, data } = await apiRequest('/categories', {
      method: 'POST',
      body: formData,
      token,
    });
    setMsg(ok ? 'Category add ho gayi!' : data.error || 'Kuch galat hua');
    if (ok) {
      e.target.reset();
      loadCategories();
    } else if (status === 401) {
      setToken('');
    }
  }

  function handleChange(forceLogout = false) {
    if (forceLogout) {
      setToken('');
      return;
    }
    loadCategories();
  }

  return (
    <div className="admin">
      <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="row" style={{ alignItems: 'center', marginTop: 0 }}>
          <img className="admin-logo" src="/logo.png" alt="Divine Creation" />
          <h1>Admin panel</h1>
        </div>
        <div className="row">
          <Link className="btn" to="/">
            Website dekho
          </Link>
          {token && (
            <button type="button" className="btn del" onClick={handleLogout}>
              Logout
            </button>
          )}
        </div>
      </div>

      <p id="msg" role="status">
        {msg}
      </p>

      {!token ? (
        <form className="box" onSubmit={handleLogin}>
          <input type="password" name="password" placeholder="Password" required />
          <button className="btn">Login</button>
        </form>
      ) : (
        <div>
          <form className="box" onSubmit={handleAddCategory}>
            <h3>Nayi category</h3>
            <input name="name" placeholder="Naam" required />
            <textarea name="about" placeholder="Description" />
            <label>
              Cover photo <input type="file" name="cover" accept="image/jpeg,image/png,image/webp" />
            </label>
            <button className="btn">Add karein</button>
          </form>

          {loading
            ? Array.from({ length: 4 }, (_, i) => (
                <div key={i} className="box" aria-hidden="true">
                  <div className="skel skel-line skel-admin-row" />
                </div>
              ))
            : categories.map((c) => (
                <CategoryEditor
                  key={c.id}
                  category={c}
                  token={token}
                  setMsg={setMsg}
                  onChange={handleChange}
                />
              ))}
        </div>
      )}
    </div>
  );
}

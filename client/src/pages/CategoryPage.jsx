import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Toran from '../components/Toran.jsx';
import { apiRequest, mediaUrl } from '../api.js';

export default function CategoryPage() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState('');
  const dialogRef = useRef(null);

  useEffect(() => {
    document.title = 'Gallery | Divine Creation';
    setNotFound(false);
    setCategory(null);
    apiRequest(`/categories/${id}`).then(({ ok, data }) => {
      if (ok && data) {
        setCategory(data);
        document.title = `${data.name} | Divine Creation`;
      } else {
        setNotFound(true);
      }
    });
  }, [id]);

  function openLightbox(src) {
    setLightboxSrc(src);
    dialogRef.current?.showModal();
  }

  return (
    <>
      <header className="hero small">
        <Toran />
        <h1>{notFound ? 'Category nahi mili' : category?.name || 'Loading...'}</h1>
        {category?.about && <p>{category.about}</p>}
        <Link className="btn" to="/#work">
          Sabhi categories
        </Link>
      </header>

      <main className="wrap">
        {!notFound && category && (
          <div className="gallery">
            {category.media.length > 0 ? (
              category.media.map((m) => (
                <figure key={m.id}>
                  {m.type === 'video' ? (
                    <video controls preload="metadata" src={mediaUrl(m.url)} />
                  ) : (
                    <img
                      loading="lazy"
                      src={mediaUrl(m.url)}
                      alt={m.title || category.name}
                      onClick={() => openLightbox(mediaUrl(m.url))}
                    />
                  )}
                  {m.title && <figcaption>{m.title}</figcaption>}
                </figure>
              ))
            ) : (
              <p>Photos jald aa rahi hain.</p>
            )}
          </div>
        )}
      </main>

      <dialog ref={dialogRef} onClick={() => dialogRef.current?.close()}>
        {lightboxSrc && <img src={lightboxSrc} alt="" />}
      </dialog>
    </>
  );
}

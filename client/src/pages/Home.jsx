import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Toran from '../components/Toran.jsx';
import { apiRequest, mediaUrl } from '../api.js';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Shubh Decor | Wedding aur event decoration';
    apiRequest('/categories').then(({ ok, data }) => {
      if (ok && Array.isArray(data)) {
        setCategories(data);
      } else {
        setError(data?.error || 'Categories load nahi ho paayi.');
      }
    });
  }, []);

  return (
    <>
      <header className="hero">
        <Toran />
        <h1>Har rasam ko banayein yaadgaar</h1>
        <p>Haldi se reception tak, phoolon, roshni aur rangon se saji aapki khushiyan.</p>
        <a className="btn" href="#work">
          Hamara kaam dekhein
        </a>
      </header>

      <main className="wrap" id="work">
        <h2>Apna function chuniye</h2>
        {error && <p className="msg">{error}</p>}
        <div className="cats">
          {categories.map((c) => (
            <Link key={c.id} className="card" to={`/category/${c.id}`}>
              <div className="arch">
                <div>{c.cover && <img loading="lazy" src={mediaUrl(c.cover)} alt={c.name} />}</div>
              </div>
              <h3>{c.name}</h3>
            </Link>
          ))}
        </div>
      </main>

      <footer>
        <h3>Shubh Decor</h3>
        <p>
          Booking ke liye: <a href="https://wa.me/910000000000">WhatsApp karein</a>
        </p>
      </footer>
    </>
  );
}

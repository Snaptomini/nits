import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Toran from '../components/Toran.jsx';
import { apiRequest, mediaUrl } from '../api.js';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Divine Creation | Exclusive events, priceless memories';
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
        <img className="hero-logo" src="/logo.png" alt="Divine Creation — Exclusive events priceless memories" />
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
        <img className="footer-logo" src="/logo.png" alt="Divine Creation" />
        <h3>Divine Creation</h3>
        <p className="tagline">Exclusive events priceless memories</p>
        <div className="contact-links">
          <a href="https://wa.me/917990657405" target="_blank" rel="noreferrer">
            WhatsApp: 79906 57405
          </a>
          <a href="tel:+919023496109">Call: 90234 96109</a>
          <a
            href="https://www.instagram.com/Divine_creation2909/"
            target="_blank"
            rel="noreferrer"
          >
            Instagram: @Divine_creation2909
          </a>
        </div>
      </footer>
    </>
  );
}

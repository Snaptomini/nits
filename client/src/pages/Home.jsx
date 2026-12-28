import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Toran from '../components/Toran.jsx';
import Petals from '../components/Petals.jsx';
import SmartImage from '../components/SmartImage.jsx';
import { apiRequest, mediaUrl } from '../api.js';

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const gridRef = useRef(null);

  useEffect(() => {
    document.title = 'Divine Creation | Exclusive events, priceless memories';
    apiRequest('/categories').then(({ ok, data }) => {
      if (ok && Array.isArray(data)) {
        setCategories(data);
      } else {
        setError(data?.error || 'Categories load nahi ho paayi.');
      }
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!categories.length || !gridRef.current) return;
    const cards = gridRef.current.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      cards.forEach((el) => el.classList.add('in'));
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    cards.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [categories]);

  return (
    <>
      <header className="hero">
        <Toran />
        <Petals />
        <img
          className="hero-logo hero-anim"
          style={{ '--step': 0 }}
          src="/logo.png"
          alt="Divine Creation — Exclusive events priceless memories"
        />
        <h1 className="hero-anim" style={{ '--step': 1 }}>
          Har rasam ko banayein yaadgaar
        </h1>
        <p className="hero-anim" style={{ '--step': 2 }}>
          Haldi se reception tak, phoolon, roshni aur rangon se saji aapki khushiyan.
        </p>
        <a className="btn hero-anim shimmer" style={{ '--step': 3 }} href="#work">
          Hamara kaam dekhein
        </a>
      </header>

      <main className="wrap" id="work">
        <h2 className="section-title">Apna function chuniye</h2>
        {error && <p className="msg">{error}</p>}
        <div className="cats" ref={gridRef}>
          {loading
            ? Array.from({ length: 6 }, (_, i) => (
                <div key={i} className="card" aria-hidden="true">
                  <div className="arch">
                    <div className="skel skel-arch" />
                  </div>
                  <div className="skel skel-line skel-title" />
                </div>
              ))
            : categories.map((c, idx) => (
                <Link
                  key={c.id}
                  className="card reveal"
                  style={{ transitionDelay: `${(idx % 4) * 90}ms` }}
                  to={`/category/${c.id}`}
                >
                  <div className="arch">
                    <div>
                      {c.cover && <SmartImage src={mediaUrl(c.cover)} alt={c.name} />}
                    </div>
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

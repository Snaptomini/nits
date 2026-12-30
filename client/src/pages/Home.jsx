import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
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

  const heroCategory =
    categories.find((c) => c.cover && /^https?:\/\//i.test(c.cover)) ||
    categories.find((c) => c.cover);

  return (
    <>
      <header className="hero-lux">
        <Petals />
        <div className="hero-orb hero-orb-gold" aria-hidden="true" />
        <div className="hero-orb hero-orb-rose" aria-hidden="true" />

        <nav className="hero-nav">
          <Link to="/" className="brand-mark">
            <img src="/logo.png" alt="Divine Creation" />
            <span>
              <strong>Divine Creation</strong>
              <small>Event Decor Studio</small>
            </span>
          </Link>
          <div className="hero-nav-links">
            <a href="#work" className="nav-link">
              Portfolio
            </a>
            <a
              href="https://www.instagram.com/Divine_creation2909/"
              target="_blank"
              rel="noreferrer"
              className="nav-link"
            >
              Instagram
            </a>
            <a
              href="https://wa.me/917990657405"
              target="_blank"
              rel="noreferrer"
              className="nav-cta"
            >
              Book Now
            </a>
          </div>
        </nav>

        <div className="hero-inner">
          <div className="hero-copy">
            <span className="eyebrow hero-anim" style={{ '--step': 0 }}>
              <i aria-hidden="true">✦</i> Exclusive Events &amp; Wedding Decor
            </span>

            <h1 className="hero-headline hero-anim" style={{ '--step': 1 }}>
              Har rasam ko banayein <em>yaadgaar</em>
            </h1>

            <p className="hero-sub hero-anim" style={{ '--step': 2 }}>
              Haldi se reception tak — royal florals, warm lighting aur bespoke
              stage artistry ke saath aapke har jashn ko dete hain ek timeless
              look.
            </p>

            <div className="hero-actions hero-anim" style={{ '--step': 3 }}>
              <a className="btn shimmer" href="#work">
                Hamara kaam dekhein
              </a>
              <a
                className="btn btn-ghost"
                href="https://wa.me/917990657405"
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp Consultation
              </a>
            </div>

            <div className="hero-stats hero-anim" style={{ '--step': 4 }}>
              <div>
                <strong>100%</strong>
                <span>Custom Themes</span>
              </div>
              <div>
                <strong>Fresh</strong>
                <span>Floral Artistry</span>
              </div>
              <div>
                <strong>End-to-End</strong>
                <span>Event Styling</span>
              </div>
            </div>
          </div>

          <div className="hero-visual hero-anim" style={{ '--step': 2 }}>
            <div className="hero-arch-frame" aria-hidden="true" />
            <div className="hero-arch-card">
              {heroCategory?.cover ? (
                <SmartImage
                  src={mediaUrl(heroCategory.cover)}
                  alt={heroCategory.name}
                  loading="eager"
                />
              ) : (
                <div className="hero-arch-fallback">
                  <img src="/logo.png" alt="Divine Creation" />
                </div>
              )}
            </div>

            <div className="hero-seal" aria-hidden="true">
              <span>DC</span>
            </div>

            <div className="hero-float-badge">
              <span className="badge-dot" aria-hidden="true" />
              <div>
                <strong>{heroCategory ? heroCategory.name : 'Divine Creation'}</strong>
                <small>Exclusive events, priceless memories</small>
              </div>
            </div>
          </div>
        </div>

        <a className="scroll-cue" href="#work" aria-label="Scroll to portfolio">
          <span />
        </a>
      </header>

      <main className="wrap" id="work">
        <p className="section-eyebrow">Our Collections</p>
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

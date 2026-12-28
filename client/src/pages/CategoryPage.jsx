import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Toran from '../components/Toran.jsx';
import Petals from '../components/Petals.jsx';
import SmartImage from '../components/SmartImage.jsx';
import { apiRequest, mediaUrl } from '../api.js';

export default function CategoryPage() {
  const { id } = useParams();
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState('');
  const dialogRef = useRef(null);

  useEffect(() => {
    document.title = 'Gallery | Divine Creation';
    setNotFound(false);
    setCategory(null);
    setLoading(true);
    apiRequest(`/categories/${id}`).then(({ ok, data }) => {
      if (ok && data) {
        setCategory(data);
        document.title = `${data.name} | Divine Creation`;
      } else {
        setNotFound(true);
      }
      setLoading(false);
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
        <Petals />
        <h1 className="hero-anim" style={{ '--step': 0 }}>
          {loading ? (
            <span className="skel skel-hero-title" aria-label="Loading" />
          ) : notFound ? (
            'Category nahi mili'
          ) : (
            category?.name
          )}
        </h1>
        {category?.about && (
          <p className="hero-anim" style={{ '--step': 1 }}>
            {category.about}
          </p>
        )}
        <Link className="btn hero-anim shimmer" style={{ '--step': 2 }} to="/#work">
          Sabhi categories
        </Link>
      </header>

      <main className="wrap">
        {loading && (
          <div className="gallery" aria-hidden="true">
            {[260, 190, 310, 220, 280, 200].map((h, i) => (
              <figure key={i}>
                <div className="skel skel-block" style={{ height: `${h}px` }} />
              </figure>
            ))}
          </div>
        )}
        {!loading && !notFound && category && (
          category.media.length > 0 ? (
            <div className="gallery">
              {category.media.map((m, idx) => (
                <figure
                  key={m.id}
                  className="gallery-item"
                  style={{ animationDelay: `${Math.min(idx, 10) * 70}ms` }}
                >
                  {m.type === 'video' ? (
                    <video controls preload="metadata" src={mediaUrl(m.url)} />
                  ) : (
                    <SmartImage
                      src={mediaUrl(m.url)}
                      alt={m.title || category.name}
                      onClick={() => openLightbox(mediaUrl(m.url))}
                    />
                  )}
                  {m.title && <figcaption>{m.title}</figcaption>}
                </figure>
              ))}
            </div>
          ) : (
            <div className="empty-gallery">
              <div className="empty-card">
                <span className="empty-icon" aria-hidden="true">✦</span>
                <h3>Photos jald aa rahi hain</h3>
                <p>Is category ki naye decoration photos jaldi upload hongi.</p>
              </div>
            </div>
          )
        )}
      </main>

      <dialog ref={dialogRef} onClick={() => dialogRef.current?.close()}>
        {lightboxSrc && <img src={lightboxSrc} alt="" />}
      </dialog>
    </>
  );
}

import { useEffect, useRef, useState } from 'react';

export default function SmartImage({ src, alt = '', className = '', onClick, loading = 'lazy' }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setFailed(false);
    if (imgRef.current?.complete) {
      setLoaded(true);
      if (imgRef.current.naturalWidth === 0) setFailed(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  if (failed) {
    return (
      <span className="img-fallback" role="img" aria-label={alt}>
        Image unavailable
      </span>
    );
  }

  return (
    <span className={`img-wrap ${loaded ? 'is-loaded' : 'skel'}`}>
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        className={className}
        onClick={onClick}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(true);
          setFailed(true);
        }}
      />
    </span>
  );
}

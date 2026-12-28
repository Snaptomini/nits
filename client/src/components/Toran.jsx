import { useEffect, useState } from 'react';

const HEIGHTS = [54, 90, 36, 72];

export default function Toran() {
  const [count, setCount] = useState(() => Math.max(4, Math.floor(window.innerWidth / 55)));

  useEffect(() => {
    const onResize = () => setCount(Math.max(4, Math.floor(window.innerWidth / 55)));
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div className="toran" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <i
          key={i}
          style={{
            '--h': `${HEIGHTS[i % 4]}px`,
            '--d': `${(i % 5) * 0.35}s`,
          }}
        />
      ))}
    </div>
  );
}

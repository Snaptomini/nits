const PETALS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 7.3 + 4) % 96}%`,
  delay: `${(i * 0.7) % 6}s`,
  duration: `${8 + (i % 5) * 2.2}s`,
  size: `${8 + (i % 4) * 4}px`,
  drift: `${(i % 2 === 0 ? 1 : -1) * (18 + (i % 3) * 14)}px`,
  gold: i % 3 !== 0,
}));

export default function Petals() {
  return (
    <div className="petals" aria-hidden="true">
      {PETALS.map((p, i) => (
        <span
          key={i}
          className={p.gold ? 'petal gold' : 'petal rose'}
          style={{
            left: p.left,
            width: p.size,
            height: p.size,
            animationDelay: p.delay,
            animationDuration: p.duration,
            '--drift': p.drift,
          }}
        />
      ))}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

/**
 * Full-overlay 3·2·1 countdown. Calls onComplete once it ticks past 1.
 * Pass a stable onComplete (useCallback) so the timer isn't reset on re-render.
 */
export default function Countdown({
  from = 3,
  onComplete,
}: {
  from?: number;
  onComplete: () => void;
}) {
  const [n, setN] = useState(from);

  useEffect(() => {
    if (n <= 0) {
      onComplete();
      return;
    }
    const timer = setTimeout(() => setN((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [n, onComplete]);

  if (n <= 0) return null;

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60">
      <span
        key={n}
        className="animate-pop font-display text-[9rem] font-bold uppercase leading-none text-neon-lime"
      >
        {n}
      </span>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

const FLIP_MS = 120;

/** A bound flip book that thumbs through the baked pages. */
export default function FlipbookPlayer({ pages }: { pages: string[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (pages.length === 0) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % pages.length);
    }, FLIP_MS);
    return () => clearInterval(timer);
  }, [pages.length]);

  if (pages.length === 0) return null;

  return (
    <div className="[perspective:1200px]">
      <div className="relative">
        {/* page-stack thickness peeking out behind */}
        <div className="absolute inset-0 translate-x-[6px] translate-y-[6px] rounded-r-xl bg-ink/15" />
        <div className="absolute inset-0 translate-x-[3px] translate-y-[3px] rounded-r-xl bg-ink/25" />
        {/* booklet body */}
        <div className="relative flex overflow-hidden rounded-xl shadow-2xl shadow-ink/25">
          <img
            src={pages[index]}
            alt="Flip book page"
            className="block h-[38cqh] w-auto object-cover"
          />
        </div>
      </div>
    </div>
  );
}

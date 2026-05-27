"use client";

import type { ReactNode } from "react";
import type { FrameChoice } from "@/app/_lib/booth-context";
import { CONFETTI_PALETTE, resolveFrame, type MotifType } from "@/app/_lib/frames";
import { FrameMotif } from "@/app/_components/icons";

function MotifRow({
  motif,
  color,
  className,
}: {
  motif: MotifType;
  color: string;
  className: string;
}) {
  return (
    <div className={className}>
      {Array.from({ length: 5 }).map((_, i) =>
        motif === "confetti" ? (
          <FrameMotif
            key={i}
            type="dot"
            color={CONFETTI_PALETTE[i % CONFETTI_PALETTE.length]}
            size={20}
          />
        ) : (
          <FrameMotif key={i} type={motif} color={color} size={20} />
        ),
      )}
    </div>
  );
}

/**
 * CSS preview of a frame around arbitrary media. Visually mirrors what
 * drawFrameBorder() bakes onto the printed pages: a matte border plus a motif
 * row along the top and bottom for themed frames.
 */
export default function FramedMedia({
  frame,
  children,
  className = "",
}: {
  frame: FrameChoice;
  children: ReactNode;
  className?: string;
}) {
  const { borderColor, motif, motifColor } = resolveFrame(frame);
  const rowClass =
    "pointer-events-none absolute inset-x-0 flex h-[8%] items-center justify-around";

  return (
    <div
      className={`relative overflow-hidden shadow-lg shadow-ink/10 ${className}`}
      style={{ backgroundColor: borderColor }}
    >
      <div 
        className="absolute overflow-hidden bg-ink/80"
        style={{
          left: "35.052%",
          top: "10.026%",
          width: "60.567%",
          height: "80.720%",
          borderRadius: "3.6cqh",
        }}
      >
        {children}
      </div>
      {motif && (
        <>
          <MotifRow motif={motif} color={motifColor} className={`${rowClass} top-0`} />
          <MotifRow motif={motif} color={motifColor} className={`${rowClass} bottom-0`} />
        </>
      )}
    </div>
  );
}

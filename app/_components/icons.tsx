import type { SVGProps } from "react";
import { CONFETTI_PALETTE, type MotifType } from "@/app/_lib/frames";

type IconProps = SVGProps<SVGSVGElement>;

const strokeBase = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export function ArrowLeft(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="M19 12H5M11 18l-6-6 6-6" />
    </svg>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export function Check(props: IconProps) {
  return (
    <svg {...strokeBase} strokeWidth={2.6} {...props}>
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

export function Refresh(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}

export function Cash(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M6 12h.01M18 12h.01" />
    </svg>
  );
}

export function Phone(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <rect x="6" y="2" width="12" height="20" rx="3" />
      <path d="M11 18h2" />
    </svg>
  );
}

export function Camera(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L18 6h0a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}

export function Printer(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="M6 9V3h12v6" />
      <path d="M6 18H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2h-2" />
      <rect x="6" y="14" width="12" height="7" rx="1" />
    </svg>
  );
}

export function Download(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="M12 3v12" />
      <path d="M7 11l5 5 5-5" />
      <path d="M5 21h14" />
    </svg>
  );
}

export function Book(props: IconProps) {
  return (
    <svg {...strokeBase} {...props}>
      <path d="M3 5a2 2 0 0 1 2-2h5v17H5a2 2 0 0 0-2 2z" />
      <path d="M21 5a2 2 0 0 0-2-2h-5v17h5a2 2 0 0 1 2 2z" />
      <path d="M12 3v17" />
    </svg>
  );
}

/** SVG twin of the canvas motifs in frames.ts — used for previews. */
export function FrameMotif({
  type,
  color = "currentColor",
  size = 20,
}: {
  type: MotifType;
  color?: string;
  size?: number;
}) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    "aria-hidden": true,
  } as const;

  switch (type) {
    case "dot":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="7" fill={color} />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path
            fill={color}
            d="M12 20s-6.5-4.2-8.7-8.3C1.7 8.9 3.2 5.5 6.5 5.5c1.9 0 3 1.1 3.7 2.1.4.5.4.5.8 0 .7-1 1.8-2.1 3.7-2.1 3.3 0 4.8 3.4 3.2 6.2C18.5 15.8 12 20 12 20z"
          />
        </svg>
      );
    case "star":
      return (
        <svg {...common}>
          <path
            fill={color}
            d="M12 2.5l2.7 5.9 6.4.6-4.8 4.3 1.4 6.3L12 16.9 6.3 19.6l1.4-6.3L2.9 9l6.4-.6L12 2.5z"
          />
        </svg>
      );
    case "flower":
      return (
        <svg {...common}>
          {Array.from({ length: 5 }).map((_, i) => {
            const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
            return (
              <circle
                key={i}
                cx={12 + Math.cos(a) * 6}
                cy={12 + Math.sin(a) * 6}
                r="5"
                fill={color}
              />
            );
          })}
          <circle cx="12" cy="12" r="4" fill="#ffce5c" />
        </svg>
      );
    case "confetti":
      return (
        <svg {...common}>
          {CONFETTI_PALETTE.map((c, i) => (
            <circle
              key={c}
              cx={4 + (i % 3) * 7}
              cy={6 + Math.floor(i / 3) * 8}
              r="2.6"
              fill={c}
            />
          ))}
        </svg>
      );
  }
}

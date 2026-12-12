"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useBooth } from "@/app/_lib/booth-context";
import { Book } from "@/app/_components/icons";
import ScreenShell from "@/app/_components/screen-shell";

export default function HomeIdle() {
  const router = useRouter();
  const { reset } = useBooth();

  // Landing here is always a fresh start — clear any leftover session.
  useEffect(() => {
    reset();
  }, [reset]);

  return (
    <ScreenShell onBackgroundClick={() => router.push("/welcome")}>
      <div className="flex flex-1 cursor-pointer flex-col items-center justify-center gap-8 text-center">
        <span className="flex h-32 w-32 items-center justify-center border-2 border-neon-lime bg-surface-raised text-neon-lime shadow-brutal-lime sm:h-40 sm:w-40">
          <Book className="h-16 w-16 sm:h-20 sm:w-20" />
        </span>
        <div>
          <span className="mb-4 inline-flex items-center gap-2 border-2 border-electric-blue px-3 py-1 font-mono text-[0.7rem] font-bold uppercase tracking-[0.15em] text-electric-blue">
            <span className="h-2 w-2 bg-electric-blue" />
            Live Drop
          </span>
          <h1 className="font-display text-6xl font-bold uppercase leading-[0.9] tracking-[-0.03em] text-white sm:text-7xl">
            Flipbook
            <br />
            Studio
          </h1>
          <p className="mt-4 font-mono text-sm uppercase tracking-[0.12em] text-white/50 sm:text-base">
            Record a moment // Flip it to life
          </p>
        </div>
        <div className="mt-2 border-2 border-black bg-neon-lime px-10 py-5 font-display text-2xl font-bold uppercase tracking-[-0.01em] text-black shadow-brutal-white">
          Tap anywhere to start
        </div>
      </div>
    </ScreenShell>
  );
}

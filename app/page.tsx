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
        <span className="flex h-32 w-32 items-center justify-center rounded-[2rem] bg-blush-soft text-blush-deep shadow-md animate-pulse-soft sm:h-40 sm:w-40">
          <Book className="h-16 w-16 sm:h-20 sm:w-20" />
        </span>
        <div>
          <h1 className="text-6xl text-ink sm:text-7xl">Flipbook Studio</h1>
          <p className="mt-3 text-xl text-ink-soft sm:text-2xl">
            Record a moment. Flip it to life.
          </p>
        </div>
        <div className="mt-4 rounded-full bg-blush-deep px-10 py-5 font-display text-2xl font-semibold text-white shadow-lg shadow-blush-deep/30 animate-pulse-soft">
          Tap anywhere to start
        </div>
      </div>
    </ScreenShell>
  );
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

export const CLIP_COUNT = 3;

export type ColorFilter =
  | "none"
  | "vivid"
  | "vintage"
  | "bw"
  | "warm"
  | "cool";

export type FaceEnhance = {
  smoothing: boolean;
  brightness: boolean;
  beauty: boolean;
};

export type FrameChoice =
  | { kind: "solid"; value: string } // hex color
  | { kind: "themed"; value: string }; // theme id

export type BoothState = {
  clips: (Blob | null)[];
  faceEnhance: FaceEnhance;
  colorFilter: ColorFilter;
  frame: FrameChoice;
  rawBitmaps: ImageBitmap[];
  isExtracting: boolean;
};

const defaultState: BoothState = {
  clips: Array.from({ length: CLIP_COUNT }, () => null),
  faceEnhance: { smoothing: false, brightness: false, beauty: false },
  colorFilter: "none",
  frame: { kind: "solid", value: "#ccff00" },
  rawBitmaps: [],
  isExtracting: false,
};

type BoothContextValue = BoothState & {
  /** True once every clip slot has been recorded. */
  hasAllClips: boolean;
  setClip: (index: number, blob: Blob) => void;
  toggleFaceEnhance: (key: keyof FaceEnhance) => void;
  setColorFilter: (filter: ColorFilter) => void;
  setFrame: (frame: FrameChoice) => void;
  reset: () => void;
};

const BoothContext = createContext<BoothContextValue | null>(null);

export function BoothProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<BoothState>(defaultState);

  const setClip = useCallback((index: number, blob: Blob) => {
    setState((prev) => {
      const clips = [...prev.clips];
      clips[index] = blob;
      return { ...prev, clips };
    });
  }, []);

  const toggleFaceEnhance = useCallback((key: keyof FaceEnhance) => {
    setState((prev) => ({
      ...prev,
      faceEnhance: { ...prev.faceEnhance, [key]: !prev.faceEnhance[key] },
    }));
  }, []);

  const setColorFilter = useCallback((colorFilter: ColorFilter) => {
    setState((prev) => ({ ...prev, colorFilter }));
  }, []);

  const setFrame = useCallback((frame: FrameChoice) => {
    setState((prev) => ({ ...prev, frame }));
  }, []);

  const reset = useCallback(() => {
    // Fresh arrays/objects so we never share references with the prior session.
    setState({
      clips: Array.from({ length: CLIP_COUNT }, () => null),
      faceEnhance: { smoothing: false, brightness: false, beauty: false },
      colorFilter: "none",
      frame: { kind: "solid", value: "#ccff00" },
      rawBitmaps: [],
      isExtracting: false,
    });
  }, []);

  const extractIdRef = useRef(0);

  // Background extraction effect: run extractRawFrames whenever media/filters change
  // so the frames are fully built by the time the user reaches the Frame preview page.
  useEffect(() => {
    const validClips = state.clips.filter((c): c is Blob => c !== null);
    if (validClips.length === 0) return;

    const id = ++extractIdRef.current;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState((prev) => ({ ...prev, isExtracting: true }));

    // Import lazily to avoid circular module resolution at the top level
    Promise.all([
      import("@/app/_lib/extract-frames"),
      import("@/app/_lib/filters")
    ]).then(([{ extractRawFrames }, { buildFilterString }]) => {
      extractRawFrames(validClips, {
        framesPerClip: 6,
        filter: buildFilterString(state.colorFilter, state.faceEnhance),
        smoothing: state.faceEnhance.smoothing || state.faceEnhance.beauty,
      })
        .then((bitmaps) => {
          if (id === extractIdRef.current) {
            setState((prev) => ({ ...prev, rawBitmaps: bitmaps, isExtracting: false }));
          }
        })
        .catch(() => {
          if (id === extractIdRef.current) {
            setState((prev) => ({ ...prev, isExtracting: false }));
          }
        });
    });
  }, [state.clips, state.colorFilter, state.faceEnhance]);

  const value = useMemo<BoothContextValue>(
    () => ({
      ...state,
      hasAllClips: state.clips.every((clip) => clip !== null),
      setClip,
      toggleFaceEnhance,
      setColorFilter,
      setFrame,
      reset,
    }),
    [state, setClip, toggleFaceEnhance, setColorFilter, setFrame, reset],
  );

  return <BoothContext.Provider value={value}>{children}</BoothContext.Provider>;
}

export function useBooth() {
  const ctx = useContext(BoothContext);
  if (!ctx) {
    throw new Error("useBooth must be used within a BoothProvider");
  }
  return ctx;
}

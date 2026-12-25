import { useEffect, useState } from "react";
import { setKeySound } from "./sound";

export const PALETTES = ["green", "amber", "white"] as const;

export interface Settings {
  palette: (typeof PALETTES)[number];
  crt: boolean;
  typed: boolean;
  keySound: boolean;
  reduceMotion: boolean;
}

export function loadSettings(): Settings {
  let saved: Partial<Record<keyof Settings, unknown>> = {};
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem("settings") ?? "{}");
    if (parsed && typeof parsed === "object") saved = parsed;
  } catch {
    // Unreadable settings fall back to the defaults.
  }
  return {
    palette: PALETTES.find((p) => p === saved.palette) ?? "green",
    crt: typeof saved.crt === "boolean" ? saved.crt : false,
    typed: typeof saved.typed === "boolean" ? saved.typed : true,
    keySound: typeof saved.keySound === "boolean" ? saved.keySound : false,
    reduceMotion:
      typeof saved.reduceMotion === "boolean" ? saved.reduceMotion : window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
}

export function applySettings(settings: Settings): void {
  const data = document.documentElement.dataset;
  if (settings.palette === "green") delete data.palette;
  else data.palette = settings.palette;
  if (settings.crt) data.crt = "on";
  else delete data.crt;
  if (settings.reduceMotion) data.motion = "reduced";
  else delete data.motion;
  setKeySound(settings.keySound);
}

export function useSettings(): [Settings, (next: Settings) => void] {
  const [settings, setSettings] = useState(loadSettings);
  useEffect(() => {
    localStorage.setItem("settings", JSON.stringify(settings));
    applySettings(settings);
  }, [settings]);
  return [settings, setSettings];
}

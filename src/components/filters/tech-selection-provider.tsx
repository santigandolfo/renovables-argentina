"use client";

import { usePathname } from "next/navigation";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import {
  DEFAULT_TECHS,
  matchesPreset,
  normalizeTechs,
  PRESETS,
  type PresetKey,
  type TechKey,
} from "@/lib/technologies";

const PARAM = "fuentes";
const STORAGE_KEY = "fuentes";

interface TechSelection {
  /** Technologies counted as renewable/clean, in canonical order. Never empty. */
  techs: readonly TechKey[];
  toggle: (tech: TechKey) => void;
  applyPreset: (preset: PresetKey) => void;
}

const Context = createContext<TechSelection>({
  techs: DEFAULT_TECHS,
  toggle: () => {},
  applyPreset: () => {},
});

const parse = (value: string | null | undefined): TechKey[] | null => {
  const techs = normalizeTechs((value ?? "").split(","));
  return techs.length > 0 ? techs : null;
};

const readStored = (): TechKey[] | null => {
  try {
    return parse(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

/**
 * Holds which technologies the user counts as renewable. It survives navigation, is remembered
 * in localStorage and is shareable through `?fuentes=wind,solar,...`. Pages prerender with the
 * default (all renewables, no nuclear).
 */
export function TechSelectionProvider({ children }: { children: ReactNode }) {
  const [techs, setTechsState] = useState<readonly TechKey[]>(DEFAULT_TECHS);
  const pathname = usePathname();

  useEffect(() => {
    const initial = parse(new URLSearchParams(window.location.search).get(PARAM)) ?? readStored();
    if (initial) setTechsState(initial);
  }, []);

  // Keep the URL in step with the choice, also after client-side navigation.
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname re-applies the param on navigation
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (matchesPreset(techs, "renewable")) params.delete(PARAM);
    else params.set(PARAM, techs.join(","));
    const query = params.toString().replaceAll("%2C", ",");
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [techs, pathname]);

  const value = useMemo<TechSelection>(() => {
    const set = (next: readonly TechKey[]) => {
      setTechsState(next);
      try {
        window.localStorage.setItem(STORAGE_KEY, next.join(","));
      } catch {}
    };
    return {
      techs,
      applyPreset: (preset) => set(normalizeTechs(PRESETS[preset])),
      toggle: (tech) => {
        const next = techs.includes(tech) ? techs.filter((t) => t !== tech) : [...techs, tech];
        if (next.length > 0) set(normalizeTechs(next));
      },
    };
  }, [techs]);

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useTechSelection = () => useContext(Context);

"use client";

import { usePathname } from "next/navigation";
import { createContext, type ReactNode, useContext, useEffect, useMemo, useState } from "react";
import { DEFINITION_TECHS, DEFINITIONS, type Definition, type TechKey } from "@/lib/technologies";

const PARAM = "definicion";
const STORAGE_KEY = "definicion";

interface DefinitionContext {
  definition: Definition;
  setDefinition: (value: Definition) => void;
  techs: readonly TechKey[];
}

const Context = createContext<DefinitionContext>({
  definition: "ley",
  setDefinition: () => {},
  techs: DEFINITION_TECHS.ley,
});

const parse = (value: string | null | undefined): Definition | null =>
  DEFINITIONS.find((d) => d === value) ?? null;

const readStored = (): Definition | null => {
  try {
    return parse(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
};

/**
 * Holds the chosen definition of "renewable". It survives navigation, is remembered in
 * localStorage and is shareable through `?definicion=`. Pages prerender with the default.
 */
export function DefinitionProvider({ children }: { children: ReactNode }) {
  const [definition, setDefinitionState] = useState<Definition>("ley");
  const pathname = usePathname();

  useEffect(() => {
    const fromUrl = parse(new URLSearchParams(window.location.search).get(PARAM));
    const initial = fromUrl ?? readStored();
    if (initial) setDefinitionState(initial);
  }, []);

  // Keep the URL in step with the choice, also after client-side navigation.
  // biome-ignore lint/correctness/useExhaustiveDependencies: pathname re-applies the param on navigation
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (definition === "ley") params.delete(PARAM);
    else params.set(PARAM, definition);
    const query = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${query ? `?${query}` : ""}`);
  }, [definition, pathname]);

  const value = useMemo<DefinitionContext>(
    () => ({
      definition,
      techs: DEFINITION_TECHS[definition],
      setDefinition: (next) => {
        setDefinitionState(next);
        try {
          window.localStorage.setItem(STORAGE_KEY, next);
        } catch {}
      },
    }),
    [definition],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export const useDefinition = () => useContext(Context);

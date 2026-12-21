"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(prefers-color-scheme: dark)";

const subscribe = (onChange: () => void) => {
  const mql = window.matchMedia(QUERY);
  mql.addEventListener("change", onChange);
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => {
    mql.removeEventListener("change", onChange);
    observer.disconnect();
  };
};

const current = (): "light" | "dark" => {
  const chosen = document.documentElement.dataset.theme;
  if (chosen === "light" || chosen === "dark") return chosen;
  return window.matchMedia(QUERY).matches ? "dark" : "light";
};

/** The theme in effect: the user's choice (data-theme) or the OS scheme; "light" during SSR. */
export const useColorScheme = (): "light" | "dark" =>
  useSyncExternalStore(subscribe, current, () => "light");

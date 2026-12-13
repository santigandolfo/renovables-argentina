import { getRequestConfig } from "next-intl/server";

export const LOCALE = "es-AR";

/** Single fixed locale: no routing or request headers, so every page stays statically renderable. */
export default getRequestConfig(async () => ({
  locale: LOCALE,
  messages: (await import("../../messages/es.json")).default,
}));

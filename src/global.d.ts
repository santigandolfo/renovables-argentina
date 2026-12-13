import type messages from "../messages/es.json";

declare module "next-intl" {
  interface AppConfig {
    Locale: "es-AR";
    Messages: typeof messages;
  }
}

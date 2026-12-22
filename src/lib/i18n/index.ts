import { en, type Dictionary } from "./en";
import { zh } from "./zh";

export type { Dictionary };
export type Locale = "en" | "zh";

export const LOCALE_COOKIE = "aetherkit_locale";

export const dictionaries: Record<Locale, Dictionary> = { en, zh };

export function normalizeLocale(input?: string | null): Locale {
  if (!input) return "en";
  return input.toLowerCase().startsWith("zh") ? "zh" : "en";
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? en;
}

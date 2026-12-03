import { BREAK_CHALLENGES, type BadgeDefinition, type QuestDto } from "@studyroom/core";
import { de } from "./de";
import { en, type Messages } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { pt } from "./pt";

/** The languages the app speaks, by their own name. */
export const LANGUAGES = {
  en: "English",
  es: "Español",
  "pt-BR": "Português (Brasil)",
  fr: "Français",
  de: "Deutsch",
} as const;

export type Lang = keyof typeof LANGUAGES;

const MESSAGES: Record<Lang, Messages> = { en, es, "pt-BR": pt, fr, de };

/** "es-MX" → "es", "pt-PT" → "pt-BR". Undefined when we don't speak it. */
export function supported(tag: string | null | undefined): Lang | undefined {
  if (!tag) return undefined;
  if (tag in MESSAGES) return tag as Lang;
  const base = tag.toLowerCase().split("-")[0];
  return (Object.keys(MESSAGES) as Lang[]).find((l) => l.split("-")[0] === base);
}

/** Your own pick, then your device's language, then the community default, then English. */
export function pickLanguage(
  own: string | null,
  device: readonly string[],
  community: string,
): Lang {
  return supported(own) ?? device.map(supported).find(Boolean) ?? supported(community) ?? "en";
}

/** Everything the app says, in the current language. */
export let t: Messages = en;
/** The current language, for number and date formatting. */
export let locale: Lang = "en";

export function setLanguage(lang: Lang): void {
  t = MESSAGES[lang];
  locale = lang;
  document.documentElement.lang = lang;
}

/** "12,400" in English, "12.400" in German. */
export const num = (n: number): string => Math.round(n).toLocaleString(locale);

/** "41.5 hrs", "1 hr", "45 min". */
export function hours(minutes: number): string {
  if (minutes < 60) return t.units.minutes(String(Math.round(minutes)));
  const h = Math.round((minutes / 60) * 10) / 10;
  return t.units.hours(h.toLocaleString(locale, { maximumFractionDigits: 1 }), h);
}

export const badgeName = (badge: BadgeDefinition): string =>
  t.badgeText[badge.id]?.name ?? badge.name;

export const badgeDescription = (badge: BadgeDefinition): string =>
  t.badgeText[badge.id]?.description ?? badge.description;

export const questTitle = (quest: QuestDto): string => t.quests[quest.id] ?? quest.title;

/** The server sends a break challenge in English; this finds it in the current language. */
export function challengeText(text: string): string {
  const id = BREAK_CHALLENGES.find((c) => c.text === text)?.id;
  return (id && t.challenges[id]) || text;
}

const KEY = "studysquad.language";

/** Your own pick on this device, or null for automatic. */
export function storedLanguage(): Lang | null {
  try {
    return supported(localStorage.getItem(KEY)) ?? null;
  } catch {
    return null;
  }
}

export function storeLanguage(lang: Lang | null): void {
  try {
    if (lang) localStorage.setItem(KEY, lang);
    else localStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked; the pick then lasts until the app closes.
  }
}

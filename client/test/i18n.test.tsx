import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { availableBadges, BADGES, BREAK_CHALLENGES, QUEST_POOL } from "@studyroom/core";
import { DemoGateway } from "../src/api/demoGateway";
import { App } from "../src/App";
import {
  hours,
  LANGUAGES,
  loadLanguage,
  num,
  pickLanguage,
  setLanguage,
  storeLanguage,
  supported,
  t,
  type Lang,
} from "../src/i18n";
import { de } from "../src/i18n/de";
import { en, type Messages } from "../src/i18n/en";
import { es } from "../src/i18n/es";
import { fr } from "../src/i18n/fr";
import { pt } from "../src/i18n/pt";
import { TRACKS } from "../src/lib/library";

const MORE = import.meta.glob<Messages>("../src/i18n/more/*.ts", {
  import: "messages",
  eager: true,
});
const more = (lang: string) => MORE[`../src/i18n/more/${lang}.ts`] as Messages;

const TRANSLATIONS: [string, Messages][] = [
  ["es", es],
  ["pt-BR", pt],
  ["fr", fr],
  ["de", de],
  ...Object.keys(LANGUAGES)
    .filter((lang) => more(lang))
    .map((lang): [string, Messages] => [lang, more(lang)]),
];

afterEach(() => {
  storeLanguage(null);
  setLanguage("en");
});

describe("picking a language", () => {
  it("matches by base language", () => {
    expect(supported("es-MX")).toBe("es");
    expect(supported("pt-PT")).toBe("pt-BR");
    expect(supported("de")).toBe("de");
    expect(supported("ja-JP")).toBe("ja");
    expect(supported("ar")).toBeUndefined();
    expect(supported("")).toBeUndefined();
  });

  it("maps close relatives to the language we have", () => {
    expect(supported("no")).toBe("nb");
    expect(supported("nn-NO")).toBe("nb");
    expect(supported("tl")).toBe("fil");
    expect(supported("zh-HK")).toBe("zh-TW");
    expect(supported("zh-Hant-TW")).toBe("zh-TW");
    expect(supported("zh-SG")).toBe("zh-CN");
    expect(supported("zh")).toBe("zh-CN");
  });

  it("goes your pick, then your device, then the community, then English", () => {
    expect(pickLanguage("fr", ["de-DE"], "es")).toBe("fr");
    expect(pickLanguage(null, ["de-DE"], "es")).toBe("de");
    expect(pickLanguage(null, ["ar-SA", "fr-CA"], "es")).toBe("fr");
    expect(pickLanguage(null, ["ar-SA"], "es")).toBe("es");
    expect(pickLanguage(null, ["ar-SA"], "")).toBe("en");
    expect(pickLanguage("xx", [], "")).toBe("en");
  });
});

describe("formatting", () => {
  it("formats numbers and hours the local way", () => {
    setLanguage("de");
    expect(num(12400)).toBe("12.400");
    expect(hours(90)).toBe("1,5 Std.");
    expect(hours(45)).toBe("45 Min.");
    setLanguage("en");
    expect(num(12400)).toBe("12,400");
    expect(hours(60)).toBe("1 hr");
    expect(hours(150)).toBe("2.5 hrs");
  });
});

describe.each(TRANSLATIONS)("%s", (_lang, messages) => {
  it("names and describes every badge", () => {
    for (const badge of BADGES) {
      expect(messages.badgeText[badge.id]?.name, badge.id).toBeTruthy();
      expect(messages.badgeText[badge.id]?.description, badge.id).toBeTruthy();
    }
    expect(Object.keys(messages.badgeText).sort()).toEqual(BADGES.map((b) => b.id).sort());
  });

  it("has every break challenge, quest and genre", () => {
    expect(Object.keys(messages.challenges).sort()).toEqual(
      BREAK_CHALLENGES.map((c) => c.id).sort(),
    );
    expect(Object.keys(messages.quests).sort()).toEqual(QUEST_POOL.map((q) => q.id).sort());
    for (const genre of new Set(TRACKS.map((track) => track.genre)))
      expect(messages.sounds.genres[genre], genre).toBeTruthy();
  });
});

describe("machine translated languages", () => {
  it("has a file for every listed language beyond the first five", () => {
    const listed = Object.keys(LANGUAGES).slice(5);
    expect(listed.length).toBe(25);
    for (const lang of listed) expect(more(lang), lang).toBeDefined();
    expect(Object.keys(MORE).length).toBe(listed.length);
  });

  it("shows English until the language loads, then switches", async () => {
    setLanguage("ja");
    expect(t.timer.title).toBe(en.timer.title);
    await loadLanguage("ja");
    setLanguage("ja");
    expect(t.timer.title).toBe(more("ja").timer.title);
    await loadLanguage("es");
  });
});

describe("English", () => {
  it("leaves badges and challenges to core, and lists every quest", () => {
    expect(en.badgeText).toEqual({});
    expect(en.challenges).toEqual({});
    expect(Object.keys(en.quests).sort()).toEqual(QUEST_POOL.map((q) => q.id).sort());
    expect(availableBadges().length).toBeGreaterThan(0);
  });
});

describe("Your language", () => {
  it("switches the whole app and remembers the pick", async () => {
    const gateway = await DemoGateway.create({ bots: false, elapsedMinutes: 0 });
    const user = userEvent.setup();
    render(<App gateway={gateway} />);
    await screen.findByRole("timer");
    await user.click(screen.getByRole("button", { name: "Room settings" }));
    await user.selectOptions(screen.getByRole("combobox", { name: "Your language" }), "es");
    expect(screen.getByRole("heading", { name: "Ajustes de la sala" })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("es");
    expect(localStorage.getItem("studysquad.language")).toBe("es");
    await user.click(screen.getByRole("button", { name: "Cerrar" }));
    expect(screen.getByText("cuando quieras")).toBeInTheDocument();
    expect(t.timer.title).toBe("Trabajo profundo, juntos");

    await user.click(screen.getByRole("button", { name: "Ajustes de la sala" }));
    await user.selectOptions(screen.getByRole("combobox", { name: "Tu idioma" }), "");
    expect(screen.getByRole("heading", { name: "Room settings" })).toBeInTheDocument();
    expect(localStorage.getItem("studysquad.language")).toBeNull();
  });

  it("offers every language by its own name", async () => {
    const gateway = await DemoGateway.create({ bots: false, elapsedMinutes: 0 });
    const user = userEvent.setup();
    render(<App gateway={gateway} />);
    await screen.findByRole("timer");
    await user.click(screen.getByRole("button", { name: "Room settings" }));
    const options = screen
      .getAllByRole("option")
      .filter((o) => o.closest("select")?.id === "language")
      .map((o) => o.textContent);
    expect(options).toEqual(["Automatic (English)", ...Object.values(LANGUAGES)]);
    expect((Object.keys(LANGUAGES) satisfies string[]).slice(0, 5)).toEqual([
      "en",
      "es",
      "pt-BR",
      "fr",
      "de",
    ] satisfies Lang[]);
  });
});

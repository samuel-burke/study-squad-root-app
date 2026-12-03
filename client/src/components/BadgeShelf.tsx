import {
  availableBadges,
  badgeById,
  CARD_STYLES,
  isCardStyleUnlocked,
  SHOWCASE_SIZE,
  type BadgeCategory,
  type BadgeDefinition,
  type CardLookDto,
  type EarnedBadgeDto,
} from "@studyroom/core";
import { useRef, useState } from "react";
import { useArrowKeys } from "../state/useArrowKeys";
import { BadgeMedal } from "./BadgeMedal";
import { badgeDescription, badgeName, locale, t } from "../i18n";

export const earnedDate = (at: number) =>
  new Date(at).toLocaleDateString(locale, { month: "short", day: "numeric", year: "numeric" });

/**
 * Every badge, grouped by category. Locked badges are dimmed and say how to
 * earn them; secret ones stay "?" until someone finds them. Tapping a badge
 * shows its details in the row right below it, and earned ones can be
 * replayed or pinned to your card.
 */
export function BadgeShelf({
  earned,
  card,
  busy,
  onShowcase,
  onReplay,
}: {
  earned: EarnedBadgeDto[];
  card: CardLookDto;
  busy: boolean;
  onShowcase(badgeIds: string[]): void;
  /** Plays an earned badge's full-screen unlock moment again. */
  onReplay?(badgeId: string): void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const shelfRef = useRef<HTMLElement>(null);
  // One arrow-key grid across every category.
  useArrowKeys(shelfRef, { items: ".badge-tile" });
  const earnedAt = new Map(earned.map((b) => [b.id, b.earnedAt]));
  const catalog = availableBadges();
  const groups = new Map<BadgeCategory, BadgeDefinition[]>();
  for (const badge of catalog)
    groups.set(badge.category, [...(groups.get(badge.category) ?? []), badge]);

  const secrets = catalog.filter((b) => b.secret);
  const secretsFound = secrets.filter((b) => earnedAt.has(b.id)).length;
  const visibleTotal = catalog.length - secrets.length;
  const visibleEarned = catalog.filter((b) => !b.secret && earnedAt.has(b.id)).length;

  const pinned = card.chosenShowcase;
  const togglePin = (id: string) => {
    const base = pinned.length > 0 ? pinned : card.showcase;
    onShowcase(
      base.includes(id) ? base.filter((b) => b !== id) : [...base, id].slice(-SHOWCASE_SIZE),
    );
  };

  const detail = selected ? badgeById(selected) : undefined;
  const detailEarned = selected ? earnedAt.get(selected) : undefined;

  const detailRow = (badge: BadgeDefinition) => (
    <li key={`${badge.id}-detail`} className="badge-detail-row">
      <div className="badge-detail" role="region" aria-label={t.badges.details}>
        {badge.secret && detailEarned === undefined ? (
          <>
            <strong>{t.badges.aSecret}</strong>
            <span className="small muted">{t.badges.secretHint}</span>
          </>
        ) : (
          <>
            <div className="badge-detail-head">
              <BadgeMedal badge={badge} size={44} locked={detailEarned === undefined} />
              <strong>{badgeName(badge)}</strong>
              {onReplay && detailEarned !== undefined && (
                <button
                  type="button"
                  className="link-btn small badge-detail-replay"
                  onClick={() => onReplay(badge.id)}
                >
                  {t.common.replay}
                </button>
              )}
            </div>
            <span className="small muted">{badgeDescription(badge)}</span>
            {detailEarned !== undefined ? (
              <div className="row-between small">
                <span className="dim">{t.badges.earnedOn(earnedDate(detailEarned))}</span>
                <button
                  type="button"
                  className="link-btn"
                  disabled={busy}
                  onClick={() => togglePin(badge.id)}
                >
                  {card.showcase.includes(badge.id) ? t.badges.takeOff : t.badges.showOn}
                </button>
              </div>
            ) : (
              <span className="small dim">{t.badges.notEarned}</span>
            )}
          </>
        )}
      </div>
    </li>
  );

  return (
    <section ref={shelfRef} className="card" aria-label={t.badges.title}>
      <div className="row-between">
        <h2 style={{ fontSize: 16 }}>{t.badges.title}</h2>
        <span className="tiny dim tabular">
          {t.badges.counts(visibleEarned, visibleTotal, secretsFound, secrets.length)}
        </span>
      </div>

      <div className="showcase" aria-label={t.badges.onYourCard}>
        <span className="small muted">{t.badges.onYourCard}</span>
        <div className="showcase-badges">
          {card.showcase.length === 0 ? (
            <span className="small dim">{t.badges.earnToShow}</span>
          ) : (
            card.showcase.flatMap((id) => {
              const badge = badgeById(id);
              return badge
                ? [
                    <span key={id} className="badge-pill">
                      <BadgeMedal badge={badge} size={22} />
                      {badgeName(badge)}
                    </span>,
                  ]
                : [];
            })
          )}
        </div>
        {pinned.length > 0 && (
          <button
            type="button"
            className="link-btn small"
            disabled={busy}
            onClick={() => onShowcase([])}
          >
            {t.badges.showNewest}
          </button>
        )}
      </div>

      {[...groups.entries()].map(([category, badges]) => (
        <div key={category} className="badge-group">
          <h3 className="badge-group-title">{t.badges.categories[category]}</h3>
          <ul className="badge-grid badge-grid-shelf">
            {badges.flatMap((badge) => {
              const has = earnedAt.has(badge.id);
              const hidden = badge.secret === true && !has;
              const label = hidden
                ? t.badges.secretNotFound
                : `${badgeName(badge)}, ${has ? t.badges.earned : t.badges.locked}`;
              const tile = (
                <li key={badge.id}>
                  <button
                    type="button"
                    className="badge-tile"
                    data-earned={has}
                    data-secret={badge.secret === true}
                    aria-pressed={selected === badge.id}
                    aria-label={label}
                    onClick={() => setSelected(selected === badge.id ? null : badge.id)}
                  >
                    <BadgeMedal badge={badge} size={52} locked={!has} />
                    <span className="badge-name">{hidden ? "???" : badgeName(badge)}</span>
                  </button>
                </li>
              );
              // The details take a full row of their own, right below the tapped badge.
              return detail?.id === badge.id ? [tile, detailRow(detail)] : [tile];
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

/** Card borders and colours. Most unlock with level, a few with a badge. */
export function CardStylePicker({
  level,
  earned,
  card,
  busy,
  onPick,
}: {
  level: number;
  earned: EarnedBadgeDto[];
  card: CardLookDto;
  busy: boolean;
  onPick(style: string): void;
}) {
  const held = new Set(earned.map((b) => b.id));
  const stylesRef = useRef<HTMLUListElement>(null);
  useArrowKeys(stylesRef, { pick: true });
  return (
    <section className="card" aria-label={t.badges.cardStyle}>
      <div className="row-between">
        <h2 style={{ fontSize: 16 }}>{t.badges.cardStyle}</h2>
        <span className="tiny dim">{t.badges.cardStyleHint}</span>
      </div>
      <ul ref={stylesRef} className="style-grid" role="radiogroup" aria-label={t.badges.cardStyle}>
        <li>
          <button
            type="button"
            role="radio"
            className="style-swatch"
            data-style={card.chosenStyle === "" ? card.style : "classic"}
            aria-checked={card.chosenStyle === ""}
            disabled={busy}
            onClick={() => onPick("")}
          >
            <span className="style-name">{t.badges.automatic}</span>
            <span className="tiny dim">{t.badges.bestForLevel}</span>
          </button>
        </li>
        {CARD_STYLES.map((style) => {
          const unlocked = isCardStyleUnlocked(style, level, held);
          const badge = "badge" in style.unlock ? badgeById(style.unlock.badge) : undefined;
          // A style behind a secret badge doesn't say which badge until you have it.
          const lock =
            "level" in style.unlock
              ? t.xp.level(style.unlock.level)
              : badge?.secret
                ? t.badges.secretBadge
                : t.badges.namedBadge(badge ? badgeName(badge) : "?");
          return (
            <li key={style.id}>
              <button
                type="button"
                role="radio"
                className="style-swatch"
                data-style={style.id}
                data-locked={!unlocked}
                aria-checked={card.chosenStyle === style.id}
                disabled={busy || !unlocked}
                onClick={() => onPick(style.id)}
              >
                <span className="style-name">{style.name}</span>
                <span className="tiny dim">{unlocked ? t.badges.unlocked : lock}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

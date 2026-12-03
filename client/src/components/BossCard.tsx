import type { BossDto } from "@studyroom/core";
import { percent } from "../lib/view";
import { SwordIcon } from "./Icons";
import { locale, num, t } from "../i18n";

const DAY_MS = 86_400_000;

function daysLeft(boss: BossDto, now: number): string {
  const days = Math.max(0, Math.ceil((boss.endsAt - now) / DAY_MS));
  return t.boss.daysLeft(days);
}

function hpLeft(boss: BossDto) {
  return Math.max(0, boss.maxHpXp - boss.damageXp);
}

/** "7,320 of 12,000" — HP left rounds up so a boss never reads 0 before it's defeated. */
export function hpText(boss: BossDto): string {
  const left = boss.defeated ? 0 : Math.ceil(hpLeft(boss));
  return t.boss.hpOf(num(left), num(boss.maxHpXp));
}

/** "Strength 1.5×" — 1 decimal like the combo, or 2 when needed so 1.25 doesn't read as 1.3. */
export function strengthText(boss: BossDto): string {
  const digits = Number.isInteger(boss.strength * 10) ? 1 : 2;
  return t.boss.strength(
    boss.strength.toLocaleString(locale, {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
    }),
  );
}

export function BossCard({ boss, now }: { boss: BossDto; now: number }) {
  const left = hpLeft(boss);
  const defeatedPct = percent(boss.damageXp, boss.maxHpXp);
  return (
    <section aria-label={t.boss.weekly} className="card boss">
      <div className="row-between">
        <div className="eyebrow">
          <SwordIcon />
          {t.boss.weekly}
        </div>
        <div className="tiny muted">{daysLeft(boss, now)}</div>
      </div>
      <div className="row-between">
        <div className="boss-name">{boss.name}</div>
        <div
          className="tiny"
          style={{ color: "var(--boss-muted)", whiteSpace: "nowrap", flexShrink: 0 }}
        >
          {strengthText(boss)}
        </div>
      </div>
      <div>
        <div
          className="bar"
          role="meter"
          aria-label={t.boss.health(boss.name)}
          aria-valuemin={0}
          aria-valuemax={boss.maxHpXp}
          aria-valuenow={left}
        >
          <span style={{ width: `${100 - defeatedPct}%` }} />
        </div>
        <div
          className="row-between tabular"
          style={{ marginTop: 6, fontSize: 13, color: "var(--boss-muted)" }}
        >
          <span>{t.boss.hpLeft(hpText(boss))}</span>
          <span>{t.boss.defeated(defeatedPct)}</span>
        </div>
      </div>
    </section>
  );
}

export function MobileBoss({ boss }: { boss: BossDto }) {
  return (
    <div className="mobile-boss">
      <div className="row-between">
        <span style={{ fontWeight: 700, color: "var(--coral-text)" }}>
          {t.boss.boss(boss.name)}
        </span>
        <span style={{ color: "var(--boss-muted)" }}>
          {num(boss.defeated ? 0 : Math.ceil(hpLeft(boss)))} / {num(boss.maxHpXp)} HP
        </span>
      </div>
      <div className="bar" aria-hidden="true">
        <span style={{ width: `${100 - percent(boss.damageXp, boss.maxHpXp)}%` }} />
      </div>
    </div>
  );
}

import {
  type LeaderboardDto,
  type LeaderboardEntryDto,
  type LeaderboardMetric,
  type LeaderboardPeriod,
} from "@studyroom/core";
import { useEffect, useMemo, useRef, useState } from "react";
import { toGatewayError, type Profile, type StudyRoomGateway } from "../api/gateway";
import { useArrowKeys } from "../state/useArrowKeys";
import { useProfiles } from "../state/useProfiles";
import { Avatar } from "./Avatar";
import { OpenProfileButton } from "./MemberBoard";
import { Toggle } from "./Toggle";
import { hours, num, t } from "../i18n";

const METRICS: LeaderboardMetric[] = ["minutes", "xp"];
const PERIODS: LeaderboardPeriod[] = ["week", "month", "year", "all"];

const periodInfo = (period: LeaderboardPeriod) => t.leaderboard.periods[period];

const amount = (by: LeaderboardMetric, entry: Pick<LeaderboardEntryDto, "focusMinutes" | "xp">) =>
  by === "xp" ? `${num(entry.xp)} XP` : hours(entry.focusMinutes);

/**
 * Standings for this week, month, year or all time, by focus minutes or XP,
 * with the member's own opt-out switch.
 */
export function WeeklyLeaderboard({
  gateway,
  onOpenMember,
  refreshKey,
  onSettled,
}: {
  gateway: StudyRoomGateway;
  /** Opens a member's profile. */
  onOpenMember?(userId: string): void;
  /** Called once the first load has finished, whether it worked or not. */
  onSettled?(): void;
  /** Reloads quietly whenever this changes, such as on each room update while people focus. */
  refreshKey?: unknown;
}) {
  const [by, setBy] = useState<LeaderboardMetric>("minutes");
  const [period, setPeriod] = useState<LeaderboardPeriod>("week");
  const [board, setBoard] = useState<LeaderboardDto | null>(null);
  const periodRef = useRef<HTMLDivElement>(null);
  const byRef = useRef<HTMLDivElement>(null);
  const rowsRef = useRef<HTMLOListElement>(null);
  useArrowKeys(periodRef, { pick: true });
  useArrowKeys(byRef, { pick: true });
  useArrowKeys(rowsRef, { items: ".open-profile" });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [attempt, setAttempt] = useState(0);
  const youId = gateway.currentUserId();

  // The first load, a switch of metric or period and "Try again" are things the member
  // asked for, so their failures show. A refresh in the background keeps the
  // board on screen and tries again on the next update.
  const asked = useRef(true);
  const settle = useRef(onSettled);
  useEffect(() => {
    settle.current = onSettled;
  }, [onSettled]);
  useEffect(() => {
    let cancelled = false;
    gateway
      .getLeaderboard(by, period)
      .then((b) => {
        if (cancelled) return;
        asked.current = false;
        setBoard(b);
        setError(null);
        settle.current?.();
      })
      .catch((e: unknown) => {
        if (cancelled) return;
        if (asked.current) setError(toGatewayError(e).message);
        settle.current?.();
      });
    return () => {
      cancelled = true;
    };
  }, [gateway, attempt, by, period, refreshKey]);

  const userIds = useMemo(() => board?.entries.map((e) => e.userId) ?? [], [board]);
  const profiles = useProfiles(gateway, userIds);

  async function setShown(shown: boolean) {
    setSaving(true);
    setError(null);
    try {
      setBoard(await gateway.setLeaderboardHidden(!shown, by, period));
    } catch (e) {
      setError(toGatewayError(e).message);
    } finally {
      setSaving(false);
    }
  }

  // Until the new board arrives, the rows on screen still belong to the old one.
  const shownBy = board?.by ?? by;
  const shown = periodInfo(board?.period ?? period);
  const youListed = board?.entries.some((e) => e.userId === youId) ?? false;
  const pick = (change: () => void) => {
    asked.current = true;
    setError(null);
    change();
  };

  return (
    <section className="card" aria-label={t.leaderboard.title}>
      <div className="row-between">
        <h2 style={{ fontSize: 16 }}>{shown.title}</h2>
        <span className="tiny dim">{shown.resets}</span>
      </div>
      <div ref={periodRef} className="segmented" role="group" aria-label={t.leaderboard.period}>
        {PERIODS.map((p) => (
          <button
            key={p}
            type="button"
            aria-pressed={period === p}
            onClick={() => p !== period && pick(() => setPeriod(p))}
          >
            {periodInfo(p).label}
          </button>
        ))}
      </div>
      <div ref={byRef} className="segmented" role="group" aria-label={t.leaderboard.rankBy}>
        {METRICS.map((m) => (
          <button
            key={m}
            type="button"
            aria-pressed={by === m}
            onClick={() => m !== by && pick(() => setBy(m))}
          >
            {m === "xp" ? "XP" : t.leaderboard.minutes}
          </button>
        ))}
      </div>

      {error && (
        <div className="small" role="alert" style={{ color: "var(--coral-text)" }}>
          {error}
        </div>
      )}
      {!board && !error && <div className="muted small">{t.progress.loading}</div>}
      {error && (!board || board.by !== by || board.period !== period) && (
        <button
          type="button"
          className="btn btn-quiet"
          onClick={() => {
            asked.current = true;
            setError(null);
            setAttempt((n) => n + 1);
          }}
        >
          {t.common.tryAgain}
        </button>
      )}

      {board && (
        <>
          {board.entries.length === 0 ? (
            <div className="small muted">{t.leaderboard.empty(shownBy === "xp", shown.when)}</div>
          ) : (
            <ol ref={rowsRef} className="goal-list leaderboard" style={{ gap: 6 }}>
              {board.entries.map((entry) => (
                <LeaderboardRow
                  key={entry.userId}
                  by={shownBy}
                  entry={entry}
                  profile={profiles.get(entry.userId)}
                  you={entry.userId === youId}
                  onOpen={onOpenMember && (() => onOpenMember(entry.userId))}
                />
              ))}
              {!youListed && board.me.rank > 0 && (
                <LeaderboardRow
                  by={shownBy}
                  entry={{
                    userId: youId,
                    rank: board.me.rank,
                    focusMinutes: board.me.focusMinutes,
                    xp: board.me.xp,
                  }}
                  you
                  onOpen={onOpenMember && (() => onOpenMember(youId))}
                />
              )}
            </ol>
          )}
          {board.me.hidden && (
            <div className="small muted">
              {t.leaderboard.hidden(amount(shownBy, board.me), shown.when)}
            </div>
          )}
          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 700 }}>{t.leaderboard.showMe}</div>
              <div className="hint">{t.leaderboard.showMeHint}</div>
            </div>
            <Toggle
              label={t.leaderboard.showMe}
              checked={!board.me.hidden}
              disabled={saving}
              onChange={(shown) => void setShown(shown)}
            />
          </div>
        </>
      )}
    </section>
  );
}

function LeaderboardRow({
  by,
  entry,
  profile,
  you,
  onOpen,
}: {
  by: LeaderboardMetric;
  entry: LeaderboardEntryDto;
  profile?: Profile;
  you: boolean;
  onOpen?(): void;
}) {
  const name = profile?.name ?? (you ? t.common.you : t.board.member);
  const time = amount(by, entry);
  return (
    <li
      className="member-row"
      data-you={you}
      aria-label={t.leaderboard.rank(entry.rank, name, time)}
    >
      <OpenProfileButton name={name} you={you} onOpen={onOpen} />
      <span className="rank tabular" aria-hidden="true">
        {entry.rank}
      </span>
      <Avatar userId={entry.userId} profile={profile} you={you} />
      <div className="body" style={{ fontSize: 14, fontWeight: 700 }}>
        {name}
      </div>
      <div className="time">{time}</div>
    </li>
  );
}

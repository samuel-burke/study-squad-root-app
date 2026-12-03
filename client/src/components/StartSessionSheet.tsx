import {
  comboFor,
  formatCombo,
  formatCountdown,
  LIMITS,
  type MyStatusDto,
  type RoomStateDto,
} from "@studyroom/core";
import { useRef, useState, type FormEvent, type ReactNode } from "react";
import type { StartRequest } from "../api/gateway";
import { useArrowKeys } from "../state/useArrowKeys";
import { PeopleIcon, TimerIcon } from "./Icons";
import { Sheet } from "./Sheet";
import { Toggle } from "./Toggle";
import { t } from "../i18n";

export const SOLO_LENGTHS = [15, 25, 45, 60, 90] as const;

interface StartSessionSheetProps {
  room: RoomStateDto;
  me: MyStatusDto;
  now: number;
  busy: boolean;
  initialMode: "room" | "solo";
  /** Opened from the keyboard: start in the goal box, ready to type. */
  focusGoal?: boolean;
  onClose(): void;
  onStartRoom(request: StartRequest): Promise<boolean>;
  onStartSolo(minutes: number, request: StartRequest): Promise<boolean>;
  /** The Later tab: scheduled sessions. */
  later: ReactNode;
}

function roomHint(room: RoomStateDto, now: number) {
  const nextCombo = formatCombo(
    comboFor(room.roomParticipantCount + 1, room.features.comboEnabled),
  );
  const s = t.start;
  const comboText = room.features.comboEnabled ? ` · ${s.comboGoesTo(nextCombo)}` : "";
  const { timer } = room;
  const left = formatCountdown(timer.phaseEndsAt - now);
  if (timer.phase === "idle") return s.startsRound1 + comboText;
  if (timer.phase === "focus") return s.leftInRound(left, timer.round) + comboText;
  return s.onBreakNextIn(left) + comboText;
}

/** "What are you working on?" Now: goals, privacy, and which timer. Later: scheduled sessions. */
export function StartSessionSheet(props: StartSessionSheetProps) {
  const { room, me, now, busy, onClose } = props;
  const openGoals = me.goals.filter((g) => !g.done).length;
  const slots = Math.max(0, Math.min(2, LIMITS.maxOpenGoals - openGoals));
  const [goals, setGoals] = useState<string[]>(() => Array(slots).fill(""));
  const [goalsPrivate, setGoalsPrivate] = useState(me.goalsPrivate);
  const [mode, setMode] = useState<"room" | "solo" | "table">(props.initialMode);
  const [later, setLater] = useState(false);
  const [tableName, setTableName] = useState("");
  const [tablePreset, setTablePreset] = useState<"25-5" | "50-10">("25-5");
  const [preset, setPreset] = useState<number>(25);
  // Any whole length the server accepts, typed in. Some secret badges need one.
  const [custom, setCustom] = useState<string | null>(null);
  const minutes = custom === null ? preset : Number(custom);
  const whenRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLDivElement>(null);
  const soloRef = useRef<HTMLDivElement>(null);
  useArrowKeys(whenRef, { pick: true });
  useArrowKeys(timerRef, { pick: true, items: ":scope > [role=radio]" });
  useArrowKeys(tableRef, { pick: true });
  useArrowKeys(soloRef, { pick: true });
  const minutesValid =
    Number.isInteger(minutes) &&
    minutes >= LIMITS.soloMinMinutes &&
    minutes <= LIMITS.soloMaxMinutes;

  async function submit(event: FormEvent) {
    event.preventDefault();
    const request = { goals: goals.map((g) => g.trim()).filter(Boolean), goalsPrivate };
    const ok =
      mode === "solo"
        ? await props.onStartSolo(minutes, request)
        : await props.onStartRoom(
            mode === "table"
              ? { ...request, newTableName: tableName, newTablePreset: tablePreset }
              : request,
          );
    if (ok) onClose();
  }

  return (
    <Sheet labelledBy="start-title" onClose={onClose}>
      <h1 id="start-title">{t.start.title}</h1>
      <div ref={whenRef} className="segmented" role="group" aria-label={t.start.when}>
        {[t.start.now, t.start.later].map((label, i) => (
          <button
            key={label}
            type="button"
            aria-pressed={later === (i === 1)}
            onClick={() => setLater(i === 1)}
          >
            {label}
          </button>
        ))}
      </div>
      {later ? (
        props.later
      ) : (
        <form onSubmit={submit} style={{ display: "contents" }}>
          {slots > 0 && (
            <div className="field">
              <label htmlFor="goal-0" className="field-label">
                {t.start.goalsForSession}
              </label>
              {goals.map((value, i) => (
                <div key={i}>
                  {i > 0 && (
                    <label htmlFor={`goal-${i}`} className="visually-hidden">
                      {t.start.anotherGoal}
                    </label>
                  )}
                  <input
                    id={`goal-${i}`}
                    className="input"
                    style={{ minHeight: 48, fontSize: 16 }}
                    value={value}
                    maxLength={LIMITS.goalTextMaxLength}
                    placeholder={i === 0 ? t.start.goalPlaceholder : t.start.anotherPlaceholder}
                    data-autofocus={i === 0 && props.focusGoal ? true : undefined}
                    onChange={(e) =>
                      setGoals((list) => list.map((g, j) => (j === i ? e.target.value : g)))
                    }
                  />
                </div>
              ))}
              {openGoals > 0 && <div className="tiny dim">{t.start.alreadyOpen(openGoals)}</div>}
            </div>
          )}

          <div className="setting-row">
            <div>
              <div style={{ fontWeight: 700 }}>{t.start.keepPrivate}</div>
              <div className="hint">{t.start.othersSee}</div>
            </div>
            <Toggle label={t.start.keepPrivate} checked={goalsPrivate} onChange={setGoalsPrivate} />
          </div>

          <div ref={timerRef} className="field" role="radiogroup" aria-label={t.start.timer}>
            <div className="field-label">{t.start.timer}</div>
            <button
              type="button"
              role="radio"
              className="choice"
              aria-checked={mode === "room"}
              onClick={() => setMode("room")}
            >
              <PeopleIcon
                size={22}
                stroke={mode === "room" ? "var(--amber-strong)" : "var(--text-muted)"}
              />
              <span style={{ flex: 1 }}>
                <span className="choice-title">{t.start.joinRoom}</span>
                <span className="choice-sub">{roomHint(room, now)}</span>
              </span>
            </button>
            <button
              type="button"
              role="radio"
              className="choice"
              aria-checked={mode === "solo"}
              onClick={() => setMode("solo")}
            >
              <TimerIcon
                size={22}
                stroke={mode === "solo" ? "var(--amber-strong)" : "var(--text-muted)"}
              />
              <span style={{ flex: 1 }}>
                <span className="choice-title">{t.start.solo}</span>
                <span className="choice-sub">{t.start.soloSub}</span>
              </span>
            </button>
            <button
              type="button"
              role="radio"
              className="choice"
              aria-checked={mode === "table"}
              onClick={() => setMode("table")}
            >
              <PeopleIcon
                size={22}
                stroke={mode === "table" ? "var(--amber-strong)" : "var(--text-muted)"}
              />
              <span style={{ flex: 1 }}>
                <span className="choice-title">{t.start.newTable}</span>
                <span className="choice-sub">{t.start.newTableSub}</span>
              </span>
            </button>
            {mode === "table" && (
              <>
                <label htmlFor="table-name" className="visually-hidden">
                  {t.start.tableName}
                </label>
                <input
                  id="table-name"
                  className="input"
                  value={tableName}
                  maxLength={LIMITS.tableNameMaxLength}
                  placeholder={t.start.tablePlaceholder}
                  onChange={(e) => setTableName(e.target.value)}
                />
                <div
                  ref={tableRef}
                  className="minutes"
                  role="radiogroup"
                  aria-label={t.start.tableTimer}
                >
                  {(["25-5", "50-10"] as const).map((key) => (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={tablePreset === key}
                      onClick={() => setTablePreset(key)}
                    >
                      {key.replace("-", " / ")}
                    </button>
                  ))}
                </div>
              </>
            )}
            {mode === "solo" && (
              <div
                ref={soloRef}
                className="minutes"
                role="radiogroup"
                aria-label={t.start.soloLength}
              >
                {SOLO_LENGTHS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={custom === null && preset === m}
                    onClick={() => {
                      setPreset(m);
                      setCustom(null);
                    }}
                  >
                    {t.start.min(m)}
                  </button>
                ))}
                <button
                  type="button"
                  role="radio"
                  aria-checked={custom !== null}
                  onClick={() => setCustom((c) => c ?? String(preset))}
                >
                  {t.start.custom}
                </button>
              </div>
            )}
            {mode === "solo" && custom !== null && (
              <div className="custom-minutes">
                <label htmlFor="custom-minutes">{t.start.minutes}</label>
                <input
                  id="custom-minutes"
                  type="number"
                  inputMode="numeric"
                  min={LIMITS.soloMinMinutes}
                  max={LIMITS.soloMaxMinutes}
                  step={1}
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  aria-describedby="custom-minutes-hint"
                />
                <span id="custom-minutes-hint" className="choice-sub">
                  {t.start.range(LIMITS.soloMinMinutes, LIMITS.soloMaxMinutes)}
                </span>
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-start"
            disabled={
              busy ||
              (mode === "solo" && !minutesValid) ||
              (mode === "table" && tableName.trim() === "")
            }
          >
            {t.room.startFocusing}
          </button>
        </form>
      )}
    </Sheet>
  );
}

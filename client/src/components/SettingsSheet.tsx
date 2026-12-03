import { presetLabel, type RoomStateDto, type VoiceChannelChoiceDto } from "@studyroom/core";
import { useEffect, useState } from "react";
import { toGatewayError, type StudyRoomGateway } from "../api/gateway";
import { SelfTestPanel } from "./SelfTestPanel";
import { Sheet } from "./Sheet";
import { LANGUAGES, pickLanguage, supported, t, type Lang } from "../i18n";

/**
 * Summary of the room's rules. Admins change most of them in Root's App
 * settings, which Root already restricts to people allowed to manage apps.
 * The voice channel is the exception: Root's channel picker only lists text
 * channels, so admins pick it here from the community's voice channels.
 */
export function SettingsSheet({
  room,
  gateway,
  onClose,
  onSendFeedback,
  onShowShortcuts,
  language,
  onLanguage,
}: {
  room: RoomStateDto;
  gateway: StudyRoomGateway;
  /** Your own pick on this device; null follows your device and the community. */
  language: Lang | null;
  onLanguage(language: Lang | null): void;
  onClose(): void;
  onSendFeedback(): void;
  onShowShortcuts(): void;
}) {
  const f = room.features;
  const s = t.settings;
  const community = supported(f.language);
  const rows: [string, string][] = [
    [s.roomTimer, s.timerValue(presetLabel(room.timer.preset), room.timer.rounds)],
    [s.goals, f.goalsPublicByDefault ? s.goalsShown : s.goalsPrivate],
    [s.xp, f.xpEnabled ? s.xpOn : s.off],
    [s.combo, f.comboEnabled ? s.comboOn : s.off],
    [t.boss.weekly, f.bossEnabled ? `${s.on} · ${room.boss.name}` : s.off],
    [s.freezes, f.streakFreezesEnabled ? s.freezesOn : s.off],
    [s.botChannel, f.postChannelName ? `#${f.postChannelName}` : s.botChannelNone],
    [s.communityLanguage, community ? LANGUAGES[community] : s.notSet],
  ];
  const voiceStatus = f.voiceChannelStatus || s.voiceNone;
  const auto = LANGUAGES[pickLanguage(null, navigator.languages, f.language)];
  return (
    <Sheet labelledBy="settings-title" onClose={onClose}>
      <h1 id="settings-title">{s.title}</h1>
      <div className="field">
        <div className="row-between" style={{ gap: 12 }}>
          <label htmlFor="language" className="small muted" style={{ fontWeight: 700 }}>
            {s.yourLanguage}
          </label>
          <select
            id="language"
            className="input"
            style={{ flex: "0 1 220px", minWidth: 0 }}
            value={language ?? ""}
            onChange={(e) => onLanguage(supported(e.target.value) ?? null)}
          >
            <option value="">{s.automatic(auto)}</option>
            {Object.entries(LANGUAGES).map(([code, name]) => (
              <option key={code} value={code}>
                {name}
              </option>
            ))}
          </select>
        </div>
        <span className="tiny dim">{s.languageHint}</span>
      </div>
      <dl style={{ margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
        {rows.map(([label, value]) => (
          <div key={label} className="row-between" style={{ alignItems: "flex-start" }}>
            <dt className="small muted" style={{ fontWeight: 700 }}>
              {label}
            </dt>
            <dd style={{ margin: 0, textAlign: "right", fontSize: 14 }}>{value}</dd>
          </div>
        ))}
        <VoiceChannelSetting gateway={gateway} status={voiceStatus} />
      </dl>
      <div className="tiny dim">{s.adminsHint}</div>
      {f.feedbackEnabled && (
        <button type="button" className="btn btn-quiet" onClick={onSendFeedback}>
          {s.sendFeedback}
        </button>
      )}
      <button type="button" className="btn btn-quiet keyboard-only" onClick={onShowShortcuts}>
        {t.shortcuts.title} <kbd>?</kbd>
      </button>
      {gateway.selfTest && <SelfTestPanel selfTest={gateway.selfTest} />}
      <button type="button" className="btn" onClick={onClose} data-autofocus>
        {t.common.close}
      </button>
    </Sheet>
  );
}

/**
 * The voice channel row. Everyone sees how it resolved; admins also get a
 * dropdown of the community's voice channels and a Save button.
 */
function VoiceChannelSetting({ gateway, status }: { gateway: StudyRoomGateway; status: string }) {
  const [choice, setChoice] = useState<VoiceChannelChoiceDto | null>(null);
  const [picked, setPicked] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let live = true;
    gateway
      .getVoiceChannels()
      .then((c) => {
        if (!live) return;
        setChoice(c);
        setPicked(c.selectedId);
      })
      .catch((e: unknown) => live && setError(toGatewayError(e).message));
    return () => {
      live = false;
    };
  }, [gateway]);

  async function save() {
    setBusy(true);
    setError(null);
    setSaved(false);
    try {
      const c = await gateway.setVoiceChannel(picked);
      setChoice(c);
      setPicked(c.selectedId);
      setSaved(true);
    } catch (e) {
      setError(toGatewayError(e).message);
    } finally {
      setBusy(false);
    }
  }

  const row = (
    <div className="row-between" style={{ alignItems: "flex-start" }}>
      <dt className="small muted" style={{ fontWeight: 700 }}>
        {t.settings.voiceChannel}
      </dt>
      <dd style={{ margin: 0, textAlign: "right", fontSize: 14 }}>{status}</dd>
    </div>
  );
  if (!choice?.canEdit) {
    return (
      <>
        {row}
        {error && (
          <div role="alert" className="tiny" style={{ color: "var(--coral)" }}>
            {error}
          </div>
        )}
      </>
    );
  }

  // Keep a saved pick in the list even if Root stopped returning it.
  const known = choice.channels.some((c) => c.id === choice.selectedId);
  return (
    <div className="field">
      {row}
      <form
        className="row-between"
        style={{ gap: 8 }}
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy) void save();
        }}
      >
        <select
          className="input"
          aria-label={t.settings.voiceChannel}
          value={picked}
          disabled={busy}
          style={{ flex: 1, minWidth: 0 }}
          onChange={(event) => {
            setPicked(event.target.value);
            setSaved(false);
          }}
        >
          <option value="">{t.settings.noVoicePicked}</option>
          {!known && choice.selectedId && (
            <option value={choice.selectedId}>{t.settings.missingChannel}</option>
          )}
          {choice.channels.map((c) => (
            <option key={c.id} value={c.id}>
              {`#${c.name}`}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={busy || picked === choice.selectedId}
        >
          {busy ? t.common.saving : t.common.save}
        </button>
      </form>
      {choice.channels.length === 0 && (
        <span className="tiny dim">{t.settings.noVoiceChannels}</span>
      )}
      {saved && (
        <span role="status" className="tiny dim">
          {t.settings.voiceSaved}
        </span>
      )}
      {error && (
        <div role="alert" className="tiny" style={{ color: "var(--coral)" }}>
          {error}
        </div>
      )}
    </div>
  );
}

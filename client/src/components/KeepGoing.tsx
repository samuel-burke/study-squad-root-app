import { formatCountdown } from "@studyroom/core";
import { t } from "../i18n";

interface KeepGoingProps {
  endsAt: number;
  now: number;
  busy: boolean;
  onKeepGoing(): void;
}

/**
 * Shown with the session buttons in the cycle's long break. Tapping rolls you
 * into the next cycle; otherwise the cycle ends your session as usual, and you
 * keep everything you earned.
 */
export function KeepGoing({ endsAt, now, busy, onKeepGoing }: KeepGoingProps) {
  return (
    <button
      type="button"
      className="btn btn-primary"
      disabled={busy}
      onClick={onKeepGoing}
      aria-keyshortcuts="Enter"
      title={t.room.keepGoingTitle}
    >
      {t.room.keepGoing} · {formatCountdown(endsAt - now).replace(/^0(\d)/, "$1")}
    </button>
  );
}

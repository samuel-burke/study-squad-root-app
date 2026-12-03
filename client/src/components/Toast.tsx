import { CloseIcon } from "./Icons";
import { t } from "../i18n";

export function Toast({ message, onDismiss }: { message: string; onDismiss(): void }) {
  return (
    <div className="toast" role="alert">
      <span>{message}</span>
      <button type="button" className="icon-btn" aria-label={t.common.dismiss} onClick={onDismiss}>
        <CloseIcon size={16} />
      </button>
    </div>
  );
}

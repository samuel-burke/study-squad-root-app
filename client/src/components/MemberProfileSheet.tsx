import {
  badgeById,
  SHOWCASE_SIZE,
  type BadgeDefinition,
  type MemberProfileDto,
} from "@studyroom/core";
import { useEffect, useRef, useState } from "react";
import { toGatewayError, type StudyRoomGateway } from "../api/gateway";
import { useArrowKeys } from "../state/useArrowKeys";
import { useProfiles } from "../state/useProfiles";
import { Avatar } from "./Avatar";
import { BadgeMedal } from "./BadgeMedal";
import { FlameIcon } from "./Icons";
import { XpBar } from "./SessionPanel";
import { Sheet } from "./Sheet";
import { badgeDescription, badgeName, num, t } from "../i18n";
import { earnedDate } from "./BadgeShelf";

/**
 * A member's profile, opened by tapping them on the board or the leaderboard:
 * level, XP, streak and the badges they've earned. Only game stats; their
 * goals and focus history stay private.
 */
export function MemberProfileSheet({
  gateway,
  userId,
  you,
  xpEnabled,
  onClose,
  onReplayBadge,
}: {
  gateway: StudyRoomGateway;
  userId: string;
  you: boolean;
  xpEnabled: boolean;
  onClose(): void;
  /** Plays one of your own badges' unlock moment again. */
  onReplayBadge?(badgeId: string): void;
}) {
  const [profile, setProfile] = useState<MemberProfileDto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const names = useProfiles(gateway, [userId]);
  const name = names.get(userId)?.name ?? (you ? t.common.you : t.board.member);

  useEffect(() => {
    let cancelled = false;
    gateway
      .getMemberProfile(userId)
      .then((p) => !cancelled && setProfile(p))
      .catch((e: unknown) => !cancelled && setError(toGatewayError(e).message));
    return () => {
      cancelled = true;
    };
  }, [gateway, userId]);

  // Same pin/unpin as the progress shelf, only offered on your own profile.
  const togglePin = async (id: string) => {
    if (!profile) return;
    const base = profile.showcase;
    setSaving(true);
    setError(null);
    try {
      const { card } = await gateway.setBadgeShowcase(
        base.includes(id) ? base.filter((b) => b !== id) : [...base, id].slice(-SHOWCASE_SIZE),
      );
      setProfile({ ...profile, showcase: card.showcase });
    } catch (e) {
      setError(toGatewayError(e).message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Sheet labelledBy="member-profile-title" onClose={onClose} className="profile-sheet">
      <div className="profile-head">
        <Avatar userId={userId} profile={names.get(userId)} you={you} />
        <div style={{ minWidth: 0 }}>
          <h1 id="member-profile-title" className="profile-name">
            {name}
          </h1>
          {you && <div className="small muted">{t.profile.whatOthersSee}</div>}
        </div>
      </div>

      {error && (
        <div className="small" role="alert" style={{ color: "var(--coral-text)" }}>
          {error}
        </div>
      )}
      {!profile && !error && <div className="muted small">{t.progress.loading}</div>}
      {profile && (
        <>
          <ProfileStats profile={profile} xpEnabled={xpEnabled} />
          <ProfileBadges
            profile={profile}
            you={you}
            selected={selected}
            onSelect={(id) => setSelected(selected === id ? null : id)}
            own={
              you
                ? { busy: saving, onReplay: onReplayBadge, onPin: (id) => void togglePin(id) }
                : undefined
            }
          />
        </>
      )}

      <button type="button" className="btn" onClick={onClose} data-autofocus>
        {t.common.close}
      </button>
    </Sheet>
  );
}

function ProfileStats({ profile, xpEnabled }: { profile: MemberProfileDto; xpEnabled: boolean }) {
  return (
    <section className="profile-stats" aria-label={t.profile.stats}>
      {xpEnabled ? (
        <div className="profile-level">
          <div className="level-badge" aria-hidden="true">
            <small>{t.progress.levelCaps}</small>
            <strong>{profile.level}</strong>
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <XpBar me={profile} />
            <div className="tiny dim tabular" style={{ marginTop: 6 }}>
              {t.profile.xpTotal(num(profile.xpTotal))}
            </div>
          </div>
        </div>
      ) : (
        <div className="profile-level">
          <span className="level-chip">{t.board.lv(profile.level)}</span>
        </div>
      )}
      <div className="profile-streak">
        <FlameIcon size={18} stroke="var(--flame)" />
        <span>{t.board.streak(profile.streak)}</span>
      </div>
    </section>
  );
}

function ProfileBadges({
  profile,
  you,
  selected,
  onSelect,
  own,
}: {
  profile: MemberProfileDto;
  you: boolean;
  selected: string | null;
  onSelect(id: string): void;
  /** Your own profile: the shelf's Replay and "Show on my card". */
  own?: { busy: boolean; onReplay?(id: string): void; onPin(id: string): void };
}) {
  const earned = profile.badges
    .map((b) => ({ badge: badgeById(b.id), earnedAt: b.earnedAt }))
    .filter((b): b is { badge: BadgeDefinition; earnedAt: number } => b.badge !== undefined)
    .reverse();
  const showcase = profile.showcase.flatMap((id) => badgeById(id) ?? []);
  const detail = earned.find((b) => b.badge.id === selected);
  const gridRef = useRef<HTMLUListElement>(null);
  useArrowKeys(gridRef, { items: ".badge-tile" });

  return (
    <section className="profile-badges" aria-label={t.badges.title}>
      <div className="row-between">
        <h2 style={{ fontSize: 16 }}>{t.badges.title}</h2>
        <span className="tiny dim tabular">{t.profile.earnedCount(earned.length)}</span>
      </div>

      {showcase.length > 0 && (
        <div
          className="showcase-badges"
          aria-label={you ? t.badges.onYourCard : t.profile.onTheirCard}
        >
          {showcase.map((badge) => (
            <span key={badge.id} className="badge-pill">
              <BadgeMedal badge={badge} size={22} />
              {badgeName(badge)}
            </span>
          ))}
        </div>
      )}

      {earned.length === 0 ? (
        <div className="small muted">{t.profile.noBadges}</div>
      ) : (
        <ul ref={gridRef} className="badge-grid badge-grid-shelf">
          {earned.flatMap(({ badge }) => [
            <li key={badge.id}>
              <button
                type="button"
                className="badge-tile"
                data-earned="true"
                data-secret={badge.secret === true}
                aria-pressed={selected === badge.id}
                aria-label={badgeName(badge)}
                onClick={() => onSelect(badge.id)}
              >
                <BadgeMedal badge={badge} size={44} />
                <span className="badge-name">{badgeName(badge)}</span>
              </button>
            </li>,
            // Same as the progress shelf: the details take a full row right below the tapped badge.
            ...(detail?.badge.id === badge.id
              ? [
                  <li key={`${badge.id}-detail`} className="badge-detail-row">
                    <div className="badge-detail" role="region" aria-label={t.badges.details}>
                      <div className="badge-detail-head">
                        <BadgeMedal badge={detail.badge} size={44} />
                        <strong>{badgeName(detail.badge)}</strong>
                        {own?.onReplay && (
                          <button
                            type="button"
                            className="link-btn small badge-detail-replay"
                            onClick={() => own.onReplay?.(badge.id)}
                          >
                            {t.common.replay}
                          </button>
                        )}
                      </div>
                      {/* Someone else's secret badge doesn't give away how to find it. */}
                      <span className="small muted">
                        {detail.badge.secret && !you
                          ? t.profile.secretBadge
                          : badgeDescription(detail.badge)}
                      </span>
                      <div className="row-between small">
                        <span className="dim">
                          {t.badges.earnedOn(earnedDate(detail.earnedAt))}
                        </span>
                        {own && (
                          <button
                            type="button"
                            className="link-btn"
                            disabled={own.busy}
                            onClick={() => own.onPin(badge.id)}
                          >
                            {profile.showcase.includes(badge.id)
                              ? t.badges.takeOff
                              : t.badges.showOn}
                          </button>
                        )}
                      </div>
                    </div>
                  </li>,
                ]
              : []),
          ])}
        </ul>
      )}
    </section>
  );
}

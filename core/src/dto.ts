import type { PhaseKind } from "./timer/roomCycle";
import type { PresetKey, TimerPreset } from "./timer/presets";
import type { DayKey } from "./time/calendar";
import type { QuestUnit } from "./game/quests";

/**
 * Transport-neutral shapes the engine produces. The server maps them to
 * Protobuf messages and the client maps those back, so the UI never depends
 * on generated code directly.
 */

export type MemberStatus = "roomFocus" | "roomBreak" | "soloFocus" | "soloBreak";
export type MyStatusKind = MemberStatus | "idle";
export type RoomPhase = "idle" | PhaseKind;

export interface RoomTimerDto {
  phase: RoomPhase;
  /** 1-based round, 0 when idle. */
  round: number;
  rounds: number;
  phaseStartedAt: number;
  phaseEndsAt: number;
  preset: TimerPreset;
}

export interface MemberCardDto {
  userId: string;
  status: MemberStatus;
  /** The table the member sits at. Empty on a solo timer. */
  tableId: string;
  /** When the member's current focus or break ends (server time). */
  endsAt: number;
  /** Empty when the member keeps goals private or has none open. */
  goalText: string;
  goalPrivate: boolean;
  level: number;
  streak: number;
  /** Up to three badge ids to show on the card. */
  badges: string[];
  /** Card style id (see CARD_STYLES). */
  cardStyle: string;
  /** Place on this week's leaderboard. 0 when unranked or hidden from it. */
  weeklyRank: number;
  /** This break's challenge. Empty when not on a break. */
  challenge: string;
  /** On a break and has done this break's challenge. */
  challengeDone: boolean;
}

/** A high-five, pushed only to the member who received it. */
export interface HighFiveDto {
  fromUserId: string;
  emoji: string;
}

/** What happened on the room's last break, for the squad bot's back-to-study post. */
export interface BreakRecapDto {
  /** The challenge: "Drink a glass of water". */
  challenge: string;
  challengeDone: number;
  /** Most high-fives first, at most three. */
  highFives: { userId: string; count: number }[];
}

export interface BossDto {
  enabled: boolean;
  name: string;
  /** HP and damage are in XP. */
  maxHpXp: number;
  damageXp: number;
  /** 0.5 to 2: how much tougher than the admin's base HP this boss is. */
  strength: number;
  /** XP each contributor gets when it's defeated. */
  lootXp: number;
  endsAt: number;
  defeated: boolean;
}

export interface RoomFeaturesDto {
  presetKey: PresetKey;
  xpEnabled: boolean;
  comboEnabled: boolean;
  bossEnabled: boolean;
  streakFreezesEnabled: boolean;
  goalsPublicByDefault: boolean;
  postChannelName: string;
  /** Admins' default language, for members whose device language the app doesn't speak. */
  language: string;
  /** How the voice channel setting resolved, in words for admins. "" = not set. */
  voiceChannelStatus: string;
  /** The server can deliver feedback to the developer, so the box is shown. */
  feedbackEnabled: boolean;
}

/** The community voice channel admins picked for studying together. */
export interface VoiceDto {
  /** Empty when admins haven't picked one. */
  channelName: string;
  /** Opens the channel in Root. Empty when no link could be made. */
  joinUrl: string;
  /** Members in that channel right now. */
  userIds: string[];
}

/** A community voice channel admins can pick in the app. */
export interface VoiceChannelOptionDto {
  id: string;
  name: string;
}

/** The voice channels admins can pick from, and the current pick. */
/** A study session someone scheduled, for the Schedule sheet. */
export interface ScheduledSessionDto {
  id: string;
  title: string;
  startsAtMs: number;
  byUserId: string;
  /** Tapped "I'm in"; they're pinged when it starts. The scheduler is in by default. */
  goingUserIds: string[];
}

export interface VoiceChannelChoiceDto {
  /** The caller may change the pick (they can manage apps in this community). */
  canEdit: boolean;
  /** The picked channel id, or "" when none is picked in the app. */
  selectedId: string;
  /** Voice channels only, in sidebar order. */
  channels: VoiceChannelOptionDto[];
  /** How the voice channel resolved, in words for admins. "" = not set. */
  status: string;
}

/** A study table: a group in the room with its own timer. */
export interface TableDto {
  id: string;
  /** Empty for the main table. */
  name: string;
  timer: RoomTimerDto;
}

export interface RoomStateDto {
  serverNow: number;
  /** The main table's timer. */
  timer: RoomTimerDto;
  /** Every table with someone at it, main first, then oldest first. */
  tables: TableDto[];
  members: MemberCardDto[];
  /** People with the app open or a session running. */
  presentCount: number;
  /** Everyone at a table, whichever table. */
  roomParticipantCount: number;
  /** Combo the room would earn right now. Everyone at any table counts. */
  combo: number;
  boss: BossDto;
  features: RoomFeaturesDto;
  voice: VoiceDto;
}

export interface GoalDto {
  id: string;
  text: string;
  done: boolean;
  /** When the goal was added (server time). */
  createdAt: number;
  /** When it was ticked off (server time), or null while open. */
  completedAt: number | null;
}

export interface MyStatusDto {
  userId: string;
  status: MyStatusKind;
  endsAt: number;
  onRoomTimer: boolean;
  /** The table the member sits at. Empty when not at one. */
  tableId: string;
  xpTotal: number;
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  xpToday: number;
  /** Goals the member can still finish today for XP. 0 when XP is off. */
  goalXpLeftToday: number;
  /** All focus minutes ever in this community. Sets the color tier. */
  lifetimeFocusMinutes: number;
  streak: number;
  freezeAvailable: boolean;
  goals: GoalDto[];
  goalsPrivate: boolean;
  /** When the "Keep going?" prompt closes (server time). 0 when it isn't showing. */
  keepGoingEndsAt: number;
  /**
   * Badges the member earned in the operation that produced this status, so
   * the unlock moment plays from the reply even if the badge push is lost.
   * Left out when there are none.
   */
  newBadges?: string[];
}

export interface SnapshotDto {
  room: RoomStateDto;
  me: MyStatusDto;
}

/** Sent to everyone when a room phase ends. */
export interface PhaseCompletedDto {
  kind: PhaseKind;
  round: number;
  finisherIds: string[];
  /** Boss damage, in XP. */
  roomDamageXp: number;
  combo: number;
  room: RoomStateDto;
}

/**
 * What a session did to the weekly boss: dealt damage, landed the final blow,
 * or found it already defeated (so no damage counted).
 */
export type BossOutcome = "hit" | "finalBlow" | "alreadyDefeated";

/** Sent only to the member it is about, after a focus block they took part in. */
export interface PersonalResultDto {
  source: "room" | "solo";
  round: number;
  focusedMinutes: number;
  finished: boolean;
  baseXp: number;
  combo: number;
  xpEarned: number;
  streak: number;
  streakExtended: boolean;
  finisherIds: string[];
  /** Boss damage, in XP. 0 when the boss was already defeated. */
  roomDamageXp: number;
  bossOutcome: BossOutcome;
  goalPrompt: GoalDto | null;
  breakEndsAt: number;
  me: MyStatusDto;
}

export interface DayStatDto {
  day: DayKey;
  focusMinutes: number;
  /** A session was finished that day, so it counts toward the streak. */
  counted: boolean;
}

export interface QuestDto {
  id: string;
  title: string;
  /** Capped at the target. Whole minutes when `unit` is "minutes". */
  progress: number;
  target: number;
  unit: QuestUnit;
  /** Reward for finishing; 0 when XP is off. */
  xp: number;
  done: boolean;
}

export interface EarnedBadgeDto {
  id: string;
  earnedAt: number;
}

export interface CardLookDto {
  /** The style the member picked, or "" for automatic. */
  chosenStyle: string;
  /** The badges the member picked, or empty for "most recent". */
  chosenShowcase: string[];
  /** What the card shows right now. */
  style: string;
  showcase: string[];
}

export interface ProgressDto {
  me: MyStatusDto;
  days: DayStatDto[];
  totalFocusMinutes: number;
  quests: QuestDto[];
  /** Earned badges, oldest first. The catalog itself lives in core (BADGES). */
  badges: EarnedBadgeDto[];
  card: CardLookDto;
}

/**
 * What any member can see about another by tapping them: game stats only.
 * Goals, focus history and leaderboard minutes stay out, so nothing a member
 * keeps private (or opted out of showing) leaks through a profile.
 */
export interface MemberProfileDto {
  userId: string;
  level: number;
  xpTotal: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  streak: number;
  /** Earned badges, oldest first. */
  badges: EarnedBadgeDto[];
  /** The badges on their card, as the board shows them. */
  showcase: string[];
  cardStyle: string;
}

/** What the leaderboard ranks by. */
export type LeaderboardMetric = "minutes" | "xp";

/**
 * The stretch of time the leaderboard covers, in the community time zone:
 * this week (from Monday), this month, this year, or all time.
 */
export type LeaderboardPeriod = "week" | "month" | "year" | "all";

export interface LeaderboardEntryDto {
  userId: string;
  /** Whole focus minutes in the period. */
  focusMinutes: number;
  /** XP earned in the period from focus, goals and quests. */
  xp: number;
  /** 1-based, by the board's metric. Members with the same total share a rank. */
  rank: number;
}

/** Standings for a period by focus minutes or XP. Members who opted out are never listed. */
export interface LeaderboardDto {
  /** What `entries` and `me.rank` are ranked by. */
  by: LeaderboardMetric;
  period: LeaderboardPeriod;
  /** First day of the period in the community time zone. "" for all time. */
  startDay: DayKey;
  /** When the period ends and the board starts over (server time). 0 for all time. */
  endsAt: number;
  entries: LeaderboardEntryDto[];
  /** The caller's own totals. rank is 0 when they're hidden or have nothing to rank yet. */
  me: { rank: number; focusMinutes: number; xp: number; hidden: boolean };
}

export interface RecapDto {
  day: DayKey;
  weekday: string;
  focusMinutes: number;
  goalsDone: number;
  activeMembers: number;
  boss: { name: string; hpLeftXp: number; daysLeft: number; defeated: boolean } | null;
  topStreaks: { userId: string; streak: number }[];
  /** Most focus minutes so far this week. Empty when the admin turned it off. */
  topFocus: { userId: string; focusMinutes: number }[];
}

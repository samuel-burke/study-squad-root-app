import {
  addDays,
  badgeRoundupPost,
  BADGES,
  breakRecapLines,
  BOSSES,
  badgeById,
  bossNameFor,
  customPreset,
  dayKey,
  DEFAULT_CONFIG,
  EMPTY_STREAK,
  ErrorCode,
  levelFromXp,
  newlyEarnedBadges,
  newBoss,
  questProgress,
  questsForWeek,
  recordActiveDay,
  squadPost,
  weekKey,
  MemoryStore,
  StudyRoomEngine,
  type AppConfig,
  type HighFiveDto,
  type LeaderboardMetric,
  type LeaderboardPeriod,
  type MyStatusDto,
  type PersonalResultDto,
  type PhaseCompletedDto,
  type RecapDto,
  type RoomStateDto,
  type ScheduledSessionDto,
  type VoiceChannelChoiceDto,
  type WakeScheduler,
} from "@studyroom/core";
import type { GatewayHandlers, Profile, StartRequest, StudyRoomGateway } from "./gateway";
import { GatewayError, toGatewayError } from "./gateway";
import { t } from "../i18n";

/** Fake profile pictures (CC0 photos, see CREDITS.md), named by user id. */
const AVATARS = import.meta.glob<string>("../assets/demo-avatars/*.jpg", {
  eager: true,
  query: "?url",
  import: "default",
});

const MINUTE = 60_000;
export const DEMO_USER_ID = "demo-you";

export interface DemoOptions {
  /** Room timer focus length in minutes. Fractions allowed so tests can run fast. */
  focusMinutes?: number;
  breakMinutes?: number;
  /** How far into round 1 the room is when the page opens. */
  elapsedMinutes: number;
  bots: boolean;
  /** With bots, you start on the room timer, so your first round starts with the room's. */
  joined?: boolean;
  // Test knobs. Each one is left out unless its URL parameter is given.
  /** HP the weekly boss has left, in XP. */
  bossHpLeft?: number;
  /** Makes this week's boss the built-in boss with this name, for its strength and badges. */
  bossName?: string;
  /** Stands in for the admin's "Boss base HP" setting. */
  bossBaseHp?: number;
  /** Your starting streak and XP. */
  streak?: number;
  xp?: number;
  /** Days missed since you were last active. 0 means yesterday was active. */
  missedDays?: number;
  /**
   * Days ago you finished a session (0 is today), replayed through the real
   * streak rules so freezes are spent exactly as they would be. Replaces
   * `streak` and `missedDays` and your heatmap history.
   */
  activeDaysAgo?: number[];
  /** Stands in for the admin's "Streak freezes" setting. */
  freezes?: boolean;
  /** Badges whose unlock animation plays when the page opens, without earning them. */
  unlock?: string[];
  /** Badges you already hold when the page opens. You start with none otherwise. */
  badges?: string[];
  /** Extra hours you focused on earlier days this week, to place you on the weekly leaderboard. */
  weekHours?: number;
}

interface Bot {
  userId: string;
  name: string;
  goal: string;
  /** Lifetime XP and streak, so the board looks like a room that's been open a while. */
  xp: number;
  streak: number;
  /** Earned badges, oldest first, so cards show a few. */
  badges: string[];
  cardStyle?: string;
  private?: boolean;
  solo?: number;
}

const BOTS: Bot[] = [
  {
    userId: "bot-ana",
    name: "Ana R.",
    goal: "Orgo ch. 4 notes",
    xp: 5600,
    streak: 31,
    badges: ["first-boss", "streak-30", "night-owl"],
    cardStyle: "midnight",
  },
  {
    userId: "bot-marcus",
    name: "Marcus",
    goal: "LeetCode: 3 mediums",
    xp: 3200,
    streak: 12,
    badges: ["squad-up", "leet", "streak-7"],
  },
  {
    userId: "bot-priya",
    name: "Priya",
    goal: "Thesis lit review",
    xp: 8200,
    streak: 54,
    badges: ["focus-100h", "streak-50", "three-am"],
    private: true,
    solo: 45,
  },
  {
    userId: "bot-devon",
    name: "Devon",
    goal: "Essay intro draft",
    xp: 900,
    streak: 3,
    badges: ["streak-3"],
  },
  {
    userId: "bot-jordan",
    name: "Jordan",
    goal: "Stats HW 5",
    xp: 1700,
    streak: 8,
    badges: ["early-bird", "comeback"],
  },
  {
    userId: "bot-lena",
    name: "Lena",
    goal: "Anki: 120 cards",
    xp: 2200,
    streak: 9,
    badges: ["productive-day", "speedrun"],
    solo: 25,
  },
  {
    userId: "bot-kai",
    name: "Kai",
    goal: "Spanish reading",
    xp: 3900,
    streak: 17,
    badges: ["marathon", "full-house", "first-boss"],
  },
];

/**
 * You start at level 7 on a 5-day streak, so finishing a round makes it 6.
 * Without the simulated room (`bots=0`, the test bench) you hold no badges,
 * so each test earns its own.
 */
const YOU = {
  xp: 2315,
  streak: 5,
};
/** The weekly boss starts 39% down. */
const BOSS_DAMAGE_SHARE = 0.39;

/**
 * With the simulated room, you're a member a few weeks in, already on the
 * room timer when the page opens. You hold every badge your history earned,
 * plus these, and the XP, focus hours and boss are set so each round of your
 * first cycle has one new moment of its own:
 * 1. Full House (six of you finish at 2.0x)
 * 2. Blaze, the 50 hour color tier: the app turns red
 * 3. the room defeats the boss: First Boss, and the loot takes you to level 8
 *    (checking off a goal gets you there sooner)
 * 4. Full Cycle
 * Fifty and Focused is held early so it doesn't share Blaze's moment.
 * Timed for the live demo's 1 minute rounds; longer rounds scale.
 */
const RETURNING_BADGES = [
  "squad-up",
  "study-group",
  "first-goal",
  "quest-first",
  "marathon",
  "focus-50h",
];
/** Bots have done the everyday room things before, so their cards keep their hand-picked badges. */
const BOT_ROUTINE_BADGES = [
  "first-session",
  "squad-up",
  "study-group",
  "full-house",
  "full-cycle",
  "marathon",
  "quest-first",
  "first-boss",
];
/** Your XP per round at the room's 2.0x combo, per minute of focus. */
const ROUND_XP_PER_MINUTE = 4;
/**
 * Boss HP left per minute of focus. The room deals about 28 a round, so it
 * falls at the end of round 3, or then too if you checked off a goal after
 * round 1.
 */
const BOSS_LEFT_PER_MINUTE = 87;
const BLAZE_MINUTES = 50 * 60;
const LEVEL_8_XP = 2450;

/** One of each medal, in tier order, for `?unlock=all`. */
function onePerTier(): string[] {
  const tiers = ["bronze", "silver", "gold", "platinum", "secret"];
  return tiers.flatMap((tier) => BADGES.find((b) => b.tier === tier)?.id ?? []);
}

/**
 * Reads demo knobs from the URL, e.g. `?focus=0.2&break=0.1&bots=0`. Test
 * knobs (`bossLeft`, `bossName`, `bossHp`, `streak`, `xp`, `missed`,
 * `unlock`, `badges`, `weekHours`) set up states that take days or hours to reach for real. See
 * docs/TESTING.md.
 */
export function demoOptionsFromSearch(search: string): DemoOptions {
  const params = new URLSearchParams(search);
  const number = (key: string) => {
    const raw = params.get(key);
    const value = raw === null || raw.trim() === "" ? Number.NaN : Number(raw);
    return Number.isFinite(value) ? value : undefined;
  };
  const positive = (key: string) => {
    const value = number(key);
    return value !== undefined && value > 0 ? value : undefined;
  };
  const whole = (key: string, max: number) => {
    const value = number(key);
    return value !== undefined && value >= 0 ? Math.min(max, Math.round(value)) : undefined;
  };
  const bossName = params.get("bossName")?.trim();
  const unlock = params.get("unlock");
  const options: DemoOptions = {
    focusMinutes: positive("focus"),
    breakMinutes: positive("break"),
    elapsedMinutes: positive("elapsed") ?? (params.has("focus") ? 0 : 10.5),
    bots: params.get("bots") !== "0",
    joined: params.get("bots") !== "0" && params.get("join") !== "0",
  };
  const bossHpLeft = whole("bossLeft", 1_000_000);
  if (bossHpLeft !== undefined && bossHpLeft > 0) options.bossHpLeft = bossHpLeft;
  if (bossName && BOSSES.some((b) => b.name === bossName)) options.bossName = bossName;
  const bossBaseHp = whole("bossHp", 1_000_000);
  if (bossBaseHp !== undefined && bossBaseHp > 0) options.bossBaseHp = bossBaseHp;
  const streak = whole("streak", 1000);
  if (streak !== undefined) options.streak = streak;
  const xp = whole("xp", 10_000_000);
  if (xp !== undefined) options.xp = xp;
  const weekHours = positive("weekHours");
  if (weekHours !== undefined) options.weekHours = Math.min(100, weekHours);
  const missedDays = whole("missed", 30);
  if (missedDays !== undefined) options.missedDays = missedDays;
  const active = params.get("active");
  if (active !== null) {
    const daysAgo = active
      .split(",")
      .map((d) => Number(d.trim()))
      .filter((d) => Number.isInteger(d) && d >= 0 && d < 35);
    options.activeDaysAgo = [...new Set(daysAgo)].sort((a, b) => b - a);
  }
  if (params.get("freezes") === "0") options.freezes = false;
  const held = params.get("badges");
  if (held) {
    const known = held
      .split(",")
      .map((id) => id.trim())
      .filter((id) => badgeById(id) !== undefined);
    if (known.length > 0) options.badges = known;
  }
  if (unlock) {
    const ids = unlock === "all" ? onePerTier() : unlock.split(",").map((id) => id.trim());
    const known = ids.filter((id) => badgeById(id) !== undefined);
    if (known.length > 0) options.unlock = known;
  }
  return options;
}

class BrowserScheduler implements WakeScheduler {
  private handle: ReturnType<typeof setTimeout> | null = null;
  constructor(private readonly now: () => number) {}
  wakeAt(at: number, callback: () => void) {
    this.cancel();
    this.handle = setTimeout(callback, Math.max(0, at - this.now()));
  }
  cancel() {
    if (this.handle !== null) clearTimeout(this.handle);
    this.handle = null;
  }
}

function demoConfig(options: DemoOptions): AppConfig {
  const custom = options.focusMinutes !== undefined || options.breakMinutes !== undefined;
  const preset = custom
    ? customPreset(options.focusMinutes ?? 25, options.breakMinutes ?? 5)
    : DEFAULT_CONFIG.preset;
  return {
    ...DEFAULT_CONFIG,
    presetKey: custom ? "custom" : DEFAULT_CONFIG.presetKey,
    preset,
    boss: { ...DEFAULT_CONFIG.boss, baseHpXp: options.bossBaseHp ?? DEFAULT_CONFIG.boss.baseHpXp },
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
    postChannelId: "demo-channel",
    postChannelName: "study-hall",
    voiceChannelId: "demo-voice",
    voiceChannelName: "Study voice",
    voiceChannelUrl: "https://rootapp.com",
    voiceChannelStatus: "#Study voice",
    streakFreezesEnabled: options.freezes ?? DEFAULT_CONFIG.streakFreezesEnabled,
  };
}

/** Voice channels the demo community "has", for the Room settings dropdown. */
const DEMO_VOICE_CHANNELS = [
  { id: "demo-voice", name: "Study voice" },
  { id: "demo-voice-2", name: "Quiet library" },
];
const VOICE_PICK_KEY = "voiceChannelPick";

/**
 * Runs the real StudyRoomEngine in the browser on an in-memory store, with a
 * few simulated members. Used for local UI work and end-to-end tests.
 */
export class DemoGateway implements StudyRoomGateway {
  readonly kind = "demo" as const;
  /** Posts the app would have made in a Root channel. */
  readonly posts: string[] = [];
  private readonly listeners = new Set<GatewayHandlers>();
  private readonly engine: StudyRoomEngine;
  private readonly store = new MemoryStore();
  private readonly config: AppConfig;
  private readonly pendingBots = new Set<string>();
  private skewMs = 0;
  /** Breaks the bots already joined in on, so they do the challenge once. */
  private readonly botBreaks = new Set<string>();
  private unlockPreviewed = false;
  private nextId = 1;
  /** Devon's "7pm room timer?" from the mockup, as a scheduled session. */
  private schedule: ScheduledSessionDto[] = [
    {
      id: "demo-session-0",
      title: "Exam cram",
      startsAtMs: new Date(Date.now() + 2 * 24 * MINUTE * 60).setHours(19, 0, 0, 0),
      byUserId: "bot-devon",
      goingUserIds: ["bot-devon", "bot-ana", "bot-jordan"],
    },
  ];

  private constructor(private readonly options: DemoOptions) {
    const now = () => Date.now() + this.skewMs;
    this.config = demoConfig(options);
    this.engine = new StudyRoomEngine({
      store: this.store,
      clock: { now },
      scheduler: new BrowserScheduler(now),
      notifier: {
        roomUpdated: (room: RoomStateDto) => {
          this.emit((h) => h.roomUpdated(room));
          this.botsTakeBreak(room);
        },
        phaseCompleted: (event: PhaseCompletedDto) => this.emit((h) => h.phaseCompleted(event)),
        personalResult: (userId: string, event: PersonalResultDto) => {
          if (userId === DEMO_USER_ID) this.emit((h) => h.personalResult(event));
        },
        myStatusUpdated: (userId: string, me: MyStatusDto) => {
          if (userId === DEMO_USER_ID) this.emit((h) => h.myStatus(me));
          else this.keepBotBusy(userId, me);
        },
        badgesEarned: (userId: string, badgeIds: string[]) => {
          if (userId === DEMO_USER_ID) this.emit((h) => h.badgesEarned(badgeIds));
        },
        highFive: (toUserId: string, event: HighFiveDto) => {
          if (toUserId === DEMO_USER_ID) this.emit((h) => h.highFive(event));
          else if (event.fromUserId === DEMO_USER_ID) this.highFiveBack(toUserId, event.emoji);
        },
      },
      announcer: {
        busyRoom: async (_c, count, combo) =>
          this.post(`${count} people are focusing right now. Combo is at ${combo}x.`),
        streakMilestone: async (_c, userId, streak) =>
          this.post(`${this.nameOf(userId)} just hit a ${streak} day streak.`),
        bossDefeated: async (_c, name) => this.post(`The room defeated ${name}!`),
        dailyRecap: async (_c, recap: RecapDto) => this.post(`${recap.weekday} recap`),
        badgeRoundup: async (_c, entries) =>
          this.post(
            badgeRoundupPost(
              entries.map((e) => ({ who: this.nameOf(e.userId), badges: e.badges })),
              entries.length,
            ),
          ),
        squadMessage: async (_c, event, text, userIds, heading, _mention, recap) =>
          this.post(
            squadPost(
              event,
              text,
              userIds.map((id) => this.nameOf(id)),
              userIds.length,
              heading,
              recap
                ? breakRecapLines(
                    recap,
                    new Map(recap.highFives.map((h) => [h.userId, this.nameOf(h.userId)])),
                  )
                : [],
            ),
          ),
      },
      feedbackInbox: { deliver: async (note) => this.post(`Feedback: ${note.text}`) },
      logger: console,
      config: this.config,
      newId: () => `demo-${this.nextId++}`,
      random: Math.random,
    });
  }

  static async create(options: DemoOptions): Promise<DemoGateway> {
    const gateway = new DemoGateway(options);
    await gateway.seed();
    return gateway;
  }

  /** Bots join in the past so the room opens mid-round, like a real busy evening. */
  private async seed() {
    await this.seedHistory();
    if (this.options.bots) {
      this.skewMs = -this.options.elapsedMinutes * MINUTE;
      for (const bot of BOTS) await this.startBot(bot);
      this.skewMs = 0;
    }
    await this.engine.setPresence([
      DEMO_USER_ID,
      ...(this.options.bots ? BOTS.map((b) => b.userId) : []),
    ]);
    if (this.options.bots) await this.engine.setVoiceMembers(["bot-ana", "bot-priya"]);
    await this.engine.start();
    if (this.options.joined)
      await this.engine.joinRoomTimer(DEMO_USER_ID, { goals: ["Explore Study Squad"] });
  }

  private async seedHistory() {
    const tz = this.config.timeZone;
    const today = dayKey(Date.now(), tz);
    const yesterday = addDays(today, -1);
    const member = (userId: string, xp: number, streak: number, lastActiveDay = yesterday) =>
      this.store.members.save({
        userId,
        xpTotal: xp,
        streak: { streak, lastActiveDay, freezeWeeksUsed: [] },
        goalsPrivate: null,
      });
    const yourStreak = this.options.streak ?? YOU.streak;
    const missed = this.options.missedDays ?? 0;
    // Out of reach of three rounds' XP alone, so the boss loot is what levels you up.
    const pacedXp = LEVEL_8_XP - 3.5 * ROUND_XP_PER_MINUTE * this.roundMinutes();
    const xp = this.options.xp ?? (this.options.bots ? pacedXp : YOU.xp);
    await member(DEMO_USER_ID, xp, yourStreak, addDays(today, -1 - missed));
    const earnedAt = Date.now() - 30 * 24 * 60 * MINUTE;
    const award = async (userId: string, badges: readonly string[]) => {
      for (const [i, badgeId] of badges.entries())
        await this.store.badges.award({ userId, badgeId, earnedAt: earnedAt + i * MINUTE });
    };
    await award(DEMO_USER_ID, this.options.badges ?? (this.options.bots ? RETURNING_BADGES : []));
    if (this.options.activeDaysAgo) await this.seedActiveDays(today, this.options.activeDaysAgo);
    else await this.seedYourHistory(today, yourStreak, missed);
    await this.seedWeekHours(today);
    await this.seedBoss();
    if (!this.options.bots) return;
    await this.topUpToBlaze(today);
    await this.settleHistory(DEMO_USER_ID, today);
    // Some earlier weeks, so month, year and all time rank differently from this week.
    for (const [i, bot] of BOTS.entries()) {
      for (let back = 120; back > 0; back--) {
        const day = addDays(weekKey(today), -back);
        if ((i * 7 + back * 3) % 5 >= 2) continue;
        const focusMinutes = 20 + ((i * 31 + back * 17) % 110);
        await this.store.stats.add(bot.userId, day, { focusMinutes, xp: focusMinutes * 2 });
      }
    }
    // Earlier days this week, so the weekly leaderboard has standings to show.
    for (const [i, bot] of BOTS.entries()) {
      for (let day = weekKey(today); day < today; day = addDays(day, 1)) {
        const focusMinutes = 30 + ((i * 47 + Number(day.slice(-2)) * 29) % 120);
        // Some goal XP on top, so ranking by XP doesn't just repeat the minutes.
        const goalXp = ((i * 5 + Number(day.slice(-2))) % 3) * 25;
        await this.store.stats.add(bot.userId, day, {
          focusMinutes,
          xp: focusMinutes * 2 + goalXp,
        });
      }
    }
    for (const bot of BOTS) {
      await member(bot.userId, bot.xp, bot.streak);
      await award(bot.userId, bot.badges);
      await this.settleHistory(bot.userId, today, BOT_ROUTINE_BADGES);
      if (bot.cardStyle)
        await this.store.cards.save({ userId: bot.userId, style: bot.cardStyle, showcase: null });
    }
  }

  /** Your minutes of focus in one room round. */
  private roundMinutes() {
    return Math.floor(this.options.focusMinutes ?? 25);
  }

  /** Older focus, out of the heatmap's view, so you reach 50 hours as round 2 ends. */
  private async topUpToBlaze(today: string) {
    const { focusMinutes } = await this.store.stats.lifetime(DEMO_USER_ID);
    // A second short after round 1, so round 2 crosses it.
    const minutes = BLAZE_MINUTES - this.roundMinutes() - 1 / 60 - focusMinutes;
    if (minutes > 0)
      await this.store.stats.add(DEMO_USER_ID, addDays(today, -60), { focusMinutes: minutes });
  }

  /**
   * Pays out what a member's seeded history already earned, quietly, so it
   * doesn't all land on your first round: this week's finished quests and
   * the badges their XP, streak and focus hours reach.
   */
  private async settleHistory(userId: string, today: string, routine: readonly string[] = []) {
    const week = weekKey(today);
    const days = await this.store.stats.listForUser(userId, week, addDays(week, 6));
    for (const quest of questsForWeek(week)) {
      if (!questProgress(quest, { days, sessions: [] }).done) continue;
      const reward = { userId, weekKey: week, questId: quest.id, xp: quest.xp, rewardedAt: 0 };
      await this.store.quests.markRewarded(reward);
    }
    const you = await this.store.members.get(userId);
    if (!you) return;
    const held = new Set((await this.store.badges.list([userId])).map((b) => b.badgeId));
    const earned = newlyEarnedBadges(
      {
        xpTotal: you.xpTotal,
        level: levelFromXp(you.xpTotal).level,
        streak: { length: you.streak.streak, comebackFrom: 0, freezeSaved: false },
        lifetime: { ...(await this.store.stats.lifetime(userId)), roomRoundsFinished: 0 },
      },
      held,
    );
    for (const badgeId of new Set([...earned, ...routine.filter((id) => !held.has(id))]))
      // Before the hand-picked ones, so cards keep showing those.
      await this.store.badges.award({
        userId,
        badgeId,
        earnedAt: Date.now() - 60 * 24 * 60 * MINUTE,
      });
  }

  /** Five weeks of history: any missed days, then the streak's active days, a gap before that, then a mixed record. */
  private async seedYourHistory(today: string, yourStreak: number, missed: number) {
    for (let back = 1; back < 35; back++) {
      const streakDay = back - missed;
      const minutes =
        streakDay < 1
          ? 0
          : streakDay <= yourStreak
            ? 30 + ((back * 37) % 90)
            : streakDay === yourStreak + 1
              ? 0
              : (back * 53) % 4 === 0
                ? 0
                : (back * 29) % 140;
      if (minutes > 0)
        await this.store.stats.add(DEMO_USER_ID, addDays(today, -back), {
          focusMinutes: minutes,
          xp: minutes * 2,
          sessionsFinished: 1,
        });
    }
  }

  /** `?active=`: your history is exactly these days, and the streak replays them through the real rules. */
  private async seedActiveDays(today: string, daysAgo: number[]) {
    let streak = EMPTY_STREAK;
    for (const back of daysAgo) {
      const day = addDays(today, -back);
      streak = recordActiveDay(streak, day, this.config.streakFreezesEnabled).state;
      const minutes = 30 + ((back * 37) % 90);
      await this.store.stats.add(DEMO_USER_ID, day, {
        focusMinutes: minutes,
        xp: minutes * 2,
        sessionsFinished: 1,
      });
    }
    const you = await this.store.members.get(DEMO_USER_ID);
    if (you) await this.store.members.save({ ...you, streak });
  }

  /** `?weekHours=`: spreads extra focus over the earlier days of this week, with their XP. */
  private async seedWeekHours(today: string) {
    const hours = this.options.weekHours;
    const days: string[] = [];
    for (let day = weekKey(today); day < today; day = addDays(day, 1)) days.push(day);
    if (!hours || days.length === 0) return;
    const minutes = Math.round((hours * 60) / days.length);
    for (const day of days)
      await this.store.stats.add(DEMO_USER_ID, day, { focusMinutes: minutes, xp: minutes * 2 });
  }

  /** This week's boss, part way down. Without bots it starts fresh unless `?bossLeft=` says otherwise. */
  private async seedBoss() {
    const week = weekKey(dayKey(Date.now(), this.config.timeZone));
    const name = this.options.bossName ?? bossNameFor(week);
    const boss = newBoss(week, name, this.config.boss.baseHpXp);
    const left = this.options.bossHpLeft;
    const damageXp =
      left !== undefined
        ? Math.max(0, boss.maxHpXp - left)
        : this.options.bots
          ? Math.max(
              Math.round(boss.maxHpXp * BOSS_DAMAGE_SHARE),
              boss.maxHpXp - BOSS_LEFT_PER_MINUTE * this.roundMinutes(),
            )
          : 0;
    if (damageXp > 0 || this.options.bossName) await this.store.bosses.save({ ...boss, damageXp });
  }

  private async startBot(bot: Bot) {
    const start = { goals: [bot.goal], goalsPrivate: bot.private ?? false };
    if (bot.solo) await this.engine.startSolo(bot.userId, bot.solo, start);
    else await this.engine.joinRoomTimer(bot.userId, start);
  }

  /**
   * Bots tap "Keep going?", and when a bot's session ends anyway it starts
   * another a few seconds later, so the room never empties.
   */
  private keepBotBusy(userId: string, me: MyStatusDto) {
    const bot = BOTS.find((b) => b.userId === userId);
    if (bot && me.keepGoingEndsAt > 0) {
      this.engine.keepGoing(userId).catch(() => undefined);
      return;
    }
    if (!bot || me.status !== "idle" || this.pendingBots.has(userId)) return;
    this.pendingBots.add(userId);
    setTimeout(() => {
      this.pendingBots.delete(userId);
      const start = {
        goals: me.goals.some((g) => !g.done) ? [] : [bot.goal],
        goalsPrivate: bot.private ?? false,
      };
      const work = bot.solo
        ? this.engine.startSolo(userId, bot.solo, start)
        : this.engine.joinRoomTimer(userId, start);
      work.catch(() => undefined);
    }, 3_000);
  }

  /**
   * On a break, bots on it do the challenge a few seconds in, and one of
   * them high-fives you if you're on the break too.
   */
  private botsTakeBreak(room: RoomStateDto) {
    for (const card of room.members) {
      const bot = BOTS.find((b) => b.userId === card.userId);
      const onBreak = card.status === "roomBreak" || card.status === "soloBreak";
      const key = `${card.userId}:${card.endsAt}`;
      if (!bot || !onBreak || card.challengeDone || this.botBreaks.has(key)) continue;
      this.botBreaks.add(key);
      setTimeout(
        () => this.engine.completeBreakChallenge(card.userId).catch(() => undefined),
        2_000 + Math.random() * 6_000,
      );
    }
    const you = room.members.find((m) => m.userId === DEMO_USER_ID);
    const youKey = you ? `you:${you.endsAt}` : "";
    if (
      you &&
      you.status !== "roomFocus" &&
      you.status !== "soloFocus" &&
      !this.botBreaks.has(youKey)
    ) {
      this.botBreaks.add(youKey);
      const friend = room.members.find(
        (m) => m.status === you.status && BOTS.some((b) => b.userId === m.userId),
      );
      if (friend) setTimeout(() => this.highFiveBack(friend.userId), 4_000);
    }
  }

  /** A bot you high-fived sends the same one back. */
  private highFiveBack(botId: string, emoji = "👋") {
    setTimeout(
      () => this.engine.sendHighFive(botId, DEMO_USER_ID, emoji).catch(() => undefined),
      1_200,
    );
  }

  /**
   * `?unlock=` plays unlock animations once, on the first click or key press:
   * browsers only allow sound after one. Nothing is awarded, so a reload
   * plays them again.
   */
  private previewUnlocks() {
    const ids = this.options.unlock;
    if (!ids || this.unlockPreviewed) return;
    this.unlockPreviewed = true;
    const play = () => {
      window.removeEventListener("pointerdown", play);
      window.removeEventListener("keydown", play);
      // Let the app's own click handler unlock audio first.
      setTimeout(() => this.emit((h) => h.badgesEarned(ids)), 300);
    };
    window.addEventListener("pointerdown", play);
    window.addEventListener("keydown", play);
    console.info(`[demo] Click anywhere to play ${ids.length} badge unlock(s).`);
  }

  private emit(fn: (handlers: GatewayHandlers) => void) {
    for (const listener of this.listeners) fn(listener);
  }

  private post(text: string) {
    this.posts.push(text);
    console.info(`[demo] #study-hall: ${text}`);
  }

  private nameOf(userId: string) {
    return userId === DEMO_USER_ID
      ? t.common.you
      : (BOTS.find((b) => b.userId === userId)?.name ?? "Someone");
  }

  private async call<T>(work: () => Promise<T>): Promise<T> {
    try {
      return await work();
    } catch (error) {
      throw toGatewayError(error);
    }
  }

  currentUserId() {
    return DEMO_USER_ID;
  }

  now() {
    return Date.now() + this.skewMs;
  }

  getSnapshot() {
    return this.call(() => this.engine.getSnapshot(DEMO_USER_ID));
  }

  joinRoomTimer(request: StartRequest) {
    return this.call(() => this.engine.joinRoomTimer(DEMO_USER_ID, request));
  }

  leaveRoomTimer() {
    return this.call(() => this.engine.leaveRoomTimer(DEMO_USER_ID));
  }

  startSolo(minutes: number, request: StartRequest) {
    return this.call(() => this.engine.startSolo(DEMO_USER_ID, minutes, request));
  }

  endSolo() {
    return this.call(() => this.engine.endSolo(DEMO_USER_ID));
  }

  addGoal(text: string) {
    return this.call(() => this.engine.addGoal(DEMO_USER_ID, text));
  }

  setGoalDone(goalId: string, done: boolean) {
    return this.call(() => this.engine.setGoalDone(DEMO_USER_ID, goalId, done));
  }

  deleteGoal(goalId: string) {
    return this.call(() => this.engine.deleteGoal(DEMO_USER_ID, goalId));
  }

  editGoal(goalId: string, text: string) {
    return this.call(() => this.engine.editGoal(DEMO_USER_ID, goalId, text));
  }

  clearDoneGoals() {
    return this.call(() => this.engine.clearDoneGoals(DEMO_USER_ID));
  }

  reorderGoals(goalIds: string[]) {
    return this.call(() => this.engine.reorderGoals(DEMO_USER_ID, goalIds));
  }

  setGoalsPrivate(goalsPrivate: boolean) {
    return this.call(() => this.engine.setGoalsPrivate(DEMO_USER_ID, goalsPrivate));
  }

  deleteMyData() {
    return this.call(() => this.engine.deleteMyData(DEMO_USER_ID));
  }

  sendFeedback(text: string) {
    return this.call(() => this.engine.sendFeedback(DEMO_USER_ID, text));
  }

  keepGoing() {
    return this.call(() => this.engine.keepGoing(DEMO_USER_ID));
  }

  completeBreakChallenge() {
    return this.call(() => this.engine.completeBreakChallenge(DEMO_USER_ID));
  }

  sendHighFive(userId: string, emoji: string) {
    return this.call(() => this.engine.sendHighFive(DEMO_USER_ID, userId, emoji));
  }

  getProgress() {
    return this.call(() => this.engine.getProgress(DEMO_USER_ID));
  }

  getLeaderboard(by?: LeaderboardMetric, period?: LeaderboardPeriod) {
    return this.call(() => this.engine.getLeaderboard(DEMO_USER_ID, by, period));
  }

  setLeaderboardHidden(hidden: boolean, by?: LeaderboardMetric, period?: LeaderboardPeriod) {
    return this.call(() => this.engine.setLeaderboardHidden(DEMO_USER_ID, hidden, by, period));
  }

  setCardStyle(style: string) {
    return this.call(() => this.engine.setCardStyle(DEMO_USER_ID, style));
  }

  setBadgeShowcase(badgeIds: string[]) {
    return this.call(() => this.engine.setBadgeShowcase(DEMO_USER_ID, badgeIds));
  }

  getMemberProfile(userId: string) {
    return this.call(() => this.engine.getMemberProfile(userId));
  }

  async getVoiceChannels(): Promise<VoiceChannelChoiceDto> {
    return {
      canEdit: true,
      selectedId: (await this.store.kv.get<string>(VOICE_PICK_KEY)) ?? "",
      channels: DEMO_VOICE_CHANNELS,
      status: this.engine.getConfig().voiceChannelStatus,
    };
  }

  async setVoiceChannel(channelId: string): Promise<VoiceChannelChoiceDto> {
    const picked = DEMO_VOICE_CHANNELS.find((c) => c.id === channelId);
    if (channelId && !picked) {
      throw new GatewayError(
        ErrorCode.Validation,
        "That isn't a voice channel. Pick one from the list.",
      );
    }
    await this.store.kv.set(VOICE_PICK_KEY, channelId);
    await this.engine.setConfig({
      ...this.engine.getConfig(),
      voiceChannelId: picked?.id ?? null,
      voiceChannelName: picked?.name ?? "",
      voiceChannelUrl: picked ? "https://rootapp.com" : "",
      voiceChannelStatus: picked ? `#${picked.name}` : "",
    });
    return this.getVoiceChannels();
  }

  async getSchedule(): Promise<ScheduledSessionDto[]> {
    return [...this.schedule].sort((a, b) => a.startsAtMs - b.startsAtMs);
  }

  async scheduleSession(title: string, startsAtMs: number): Promise<ScheduledSessionDto[]> {
    const id = `demo-session-${this.schedule.length + 1}`;
    this.schedule.push({
      id,
      title: title.trim(),
      startsAtMs,
      byUserId: DEMO_USER_ID,
      goingUserIds: [DEMO_USER_ID],
    });
    return this.getSchedule();
  }

  async rsvpSession(id: string, going: boolean): Promise<ScheduledSessionDto[]> {
    this.schedule = this.schedule.map((s) =>
      s.id !== id
        ? s
        : {
            ...s,
            goingUserIds: [
              ...s.goingUserIds.filter((u) => u !== DEMO_USER_ID),
              ...(going ? [DEMO_USER_ID] : []),
            ],
          },
    );
    return this.getSchedule();
  }

  onScheduleUpdated() {
    return () => {};
  }

  async cancelScheduledSession(id: string): Promise<ScheduledSessionDto[]> {
    this.schedule = this.schedule.filter((s) => s.id !== id);
    return this.getSchedule();
  }

  async getProfiles(userIds: string[]): Promise<Profile[]> {
    return userIds.map((userId) => ({
      userId,
      name: this.nameOf(userId),
      avatarUrl: AVATARS[`../assets/demo-avatars/${userId}.jpg`],
    }));
  }

  subscribe(handlers: GatewayHandlers) {
    this.listeners.add(handlers);
    this.previewUnlocks();
    return () => {
      this.listeners.delete(handlers);
    };
  }
}

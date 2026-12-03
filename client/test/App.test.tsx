import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DemoGateway } from "../src/api/demoGateway";
import { App } from "../src/App";

async function renderApp(options: Partial<Parameters<typeof DemoGateway.create>[0]> = {}) {
  const gateway = await DemoGateway.create({ bots: false, elapsedMinutes: 0, ...options });
  const user = userEvent.setup();
  render(<App gateway={gateway} />);
  await screen.findByRole("timer");
  return { gateway, user };
}

function mockViewport(compact: boolean) {
  vi.stubGlobal("matchMedia", (query: string) => ({
    matches: compact && query.includes("max-width"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  }));
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("Study Squad app", () => {
  it("opens on an idle room with an empty board", async () => {
    await renderApp();
    expect(screen.getByRole("timer")).toHaveTextContent("25:00");
    expect(screen.getByText("ready when you are")).toBeInTheDocument();
    expect(screen.getByText(/The room is quiet/)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Focusing now · 0" })).toBeInTheDocument();
  });

  it("joins the room timer with a goal and shows your card on the board", async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole("button", { name: "Join room timer" }));
    const dialog = screen.getByRole("dialog", { name: "What are you working on?" });
    expect(within(dialog).getByRole("radio", { name: /Join the room timer/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await user.type(within(dialog).getByLabelText("Goals for this session"), "Make 20 flashcards");
    await user.click(within(dialog).getByRole("button", { name: "Start focusing" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    const board = screen.getByRole("region", { name: "Who is in the room" });
    const card = within(board).getByRole("listitem", { name: /You, Room timer/ });
    expect(card).toHaveTextContent("Make 20 flashcards");
    // The clock already shows the room timer, so the header and cards don't repeat it.
    expect(card).not.toHaveTextContent("Room timer");
    expect(screen.queryByText(/round 1 of 4/)).not.toBeInTheDocument();
    expect(screen.queryByText(/in the room$/)).not.toBeInTheDocument();
    // Like the mockup, the dot for the round in progress is filled.
    const dots = document.querySelectorAll(".round-dot");
    expect([...dots].map((d) => d.getAttribute("data-done"))).toEqual([
      "true",
      "false",
      "false",
      "false",
    ]);
    expect(screen.getByRole("button", { name: "Leave room timer" })).toBeInTheDocument();
  });

  it("shows only 'Focusing' to the room when goals are private", async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole("button", { name: "Join room timer" }));
    const dialog = screen.getByRole("dialog");
    await user.type(within(dialog).getByLabelText("Goals for this session"), "Secret thesis plan");
    await user.click(within(dialog).getByRole("switch", { name: "Keep my goals private" }));
    await user.click(within(dialog).getByRole("button", { name: "Start focusing" }));

    const card = await screen.findByRole("listitem", { name: /You, Room timer/ });
    expect(card).toHaveTextContent("Focusing");
    expect(card).not.toHaveTextContent("Secret thesis plan");
    // You still see your own goal in your private list.
    expect(
      within(screen.getByRole("region", { name: "Your session" })).getByText("Secret thesis plan"),
    ).toBeInTheDocument();
  });

  it("starts a solo timer with a chosen length", async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole("button", { name: "Start a solo timer" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("radio", { name: "45 min" }));
    await user.click(within(dialog).getByRole("button", { name: "Start focusing" }));
    // Your card sits in a Solo group; only you see its countdown.
    const card = await screen.findByRole("listitem", { name: /^You, Solo · 45:00/ });
    expect(screen.getByRole("region", { name: "Solo timers" })).toContainElement(card);
    expect(screen.getByRole("button", { name: "End solo timer" })).toBeInTheDocument();
  });

  it("starts a solo timer with a custom length, and refuses one out of range", async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole("button", { name: "Start a solo timer" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("radio", { name: "Custom" }));
    const field = within(dialog).getByLabelText("Minutes");
    const start = within(dialog).getByRole("button", { name: "Start focusing" });
    await user.clear(field);
    await user.type(field, "181");
    expect(start).toBeDisabled();
    await user.clear(field);
    await user.type(field, "42");
    expect(start).toBeEnabled();
    await user.click(start);
    expect(await screen.findByRole("listitem", { name: /You, Solo · 42:00/ })).toBeInTheDocument();
  });

  it("adds and completes goals, earning XP once", async () => {
    // A Monday noon: the demo's seeded history is all last week, so no weekly
    // quest is already done and finishing a goal gives just the goal's XP.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-11-02T12:00:00Z"));
    const { user } = await renderApp();
    const panel = screen.getByRole("region", { name: "Your session" });
    expect(within(panel).getByText("365 / 500 XP")).toBeInTheDocument();
    await user.click(within(panel).getByRole("button", { name: "Add a goal" }));
    await user.type(within(panel).getByLabelText("New goal"), "Stats HW 5{Enter}");
    const checkbox = () => within(panel).findByRole("checkbox", { name: "Stats HW 5" });
    await user.click(await checkbox());
    await waitFor(() => expect(within(panel).getByText("390 / 500 XP")).toBeInTheDocument());
    // Finished goals fold away.
    await user.click(within(panel).getByRole("button", { name: "Finished (1)" }));
    await user.click(await checkbox());
    await waitFor(async () => expect(await checkbox()).not.toBeChecked());
    await user.click(await checkbox());
    await waitFor(async () => expect(await checkbox()).toBeChecked());
    expect(within(panel).getByText("390 / 500 XP")).toBeInTheDocument();
    await user.click(within(panel).getByRole("button", { name: "Remove goal: Stats HW 5" }));
    await waitFor(() => expect(within(panel).queryByText("Stats HW 5")).not.toBeInTheDocument());
  });

  it("closes sheets with Escape and returns focus", async () => {
    const { user } = await renderApp();
    const opener = screen.getByRole("button", { name: "Room settings" });
    await user.click(opener);
    expect(screen.getByRole("dialog", { name: "Room settings" })).toHaveTextContent("25 / 5");
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("keeps scheduled sessions in the start sheet's Later tab: RSVP, schedule, cancel", async () => {
    const { user } = await renderApp();
    expect(screen.queryByText("Exam cram")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Join room timer" }));
    const dialog = screen.getByRole("dialog", { name: "What are you working on?" });
    await user.click(within(dialog).getByRole("button", { name: "Later" }));
    expect(within(dialog).getByRole("button", { name: "Later" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(dialog).toHaveTextContent("Exam cram");
    expect(dialog).toHaveTextContent("3 going");
    await user.click(within(dialog).getByRole("button", { name: "I'm in" }));
    expect(await within(dialog).findByRole("button", { name: "✓ Going" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(dialog).toHaveTextContent("4 going");

    // Only your own sessions can be cancelled.
    expect(within(dialog).queryByRole("button", { name: "Cancel" })).not.toBeInTheDocument();
    const schedule = within(dialog).getByRole("button", { name: "Schedule" });
    expect(schedule).toBeDisabled();
    await user.type(within(dialog).getByRole("textbox", { name: "Session name" }), "Finals");
    await user.click(schedule);
    expect(await within(dialog).findByText("Finals")).toBeInTheDocument();
    expect(dialog).toHaveTextContent("by you · 1 going");
    await user.click(within(dialog).getByRole("button", { name: "Cancel" }));
    await waitFor(() => expect(within(dialog).queryByText("Finals")).not.toBeInTheDocument());
  });

  it("sends anonymous feedback to the developer from room settings", async () => {
    const { user, gateway } = await renderApp();
    await user.click(screen.getByRole("button", { name: "Room settings" }));
    expect(screen.getByRole("dialog", { name: "Room settings" })).not.toHaveTextContent(
      "hello@samuelburke.dev",
    );
    await user.click(screen.getByRole("button", { name: "Send feedback" }));
    const dialog = screen.getByRole("dialog", { name: "Send feedback" });
    expect(dialog).toHaveTextContent(
      "Want a reply? Email hello@samuelburke.dev or message @5amuel on Root instead.",
    );
    const send = within(dialog).getByRole("button", { name: "Send" });
    expect(send).toBeDisabled();
    await user.type(within(dialog).getByRole("textbox"), "More boss names{Enter}please");
    await user.click(send);
    expect(await within(dialog).findByRole("status")).toHaveTextContent("Thanks!");
    await waitFor(() => expect(gateway.posts.at(-1)).toBe("Feedback: More boss names\nplease"));
    await user.click(within(dialog).getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("lets an admin pick a voice channel, save it, and see it again on reopen", async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole("button", { name: "Room settings" }));
    let dialog = screen.getByRole("dialog", { name: "Room settings" });
    const select = await within(dialog).findByRole("combobox", { name: "Voice channel" });
    expect(
      within(select)
        .getAllByRole("option")
        .map((o) => o.textContent),
    ).toEqual(["No voice channel picked", "#Study voice", "#Quiet library"]);
    const save = within(dialog).getByRole("button", { name: "Save" });
    expect(save).toBeDisabled();
    await user.selectOptions(select, "#Quiet library");
    await user.click(save);
    expect(await within(dialog).findByRole("status")).toHaveTextContent("Saved");
    expect(dialog).toHaveTextContent("#Quiet library");

    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("button", { name: "Room settings" }));
    dialog = screen.getByRole("dialog", { name: "Room settings" });
    await waitFor(() =>
      expect(within(dialog).getByRole("combobox", { name: "Voice channel" })).toHaveDisplayValue(
        "#Quiet library",
      ),
    );
  });

  it("shows members the voice channel without the dropdown", async () => {
    const { user, gateway } = await renderApp();
    vi.spyOn(gateway, "getVoiceChannels").mockResolvedValue({
      canEdit: false,
      selectedId: "",
      channels: [],
      status: "#Study voice",
    });
    await user.click(screen.getByRole("button", { name: "Room settings" }));
    const dialog = screen.getByRole("dialog", { name: "Room settings" });
    await waitFor(() => expect(gateway.getVoiceChannels).toHaveBeenCalled());
    expect(dialog).toHaveTextContent("#Study voice");
    expect(
      within(dialog).queryByRole("combobox", { name: "Voice channel" }),
    ).not.toBeInTheDocument();
  });

  it("shows why feedback couldn't be sent and keeps the note", async () => {
    const { user, gateway } = await renderApp();
    vi.spyOn(gateway, "sendFeedback").mockRejectedValueOnce(
      Object.assign(new Error("Try again in an hour."), { code: 1004 }),
    );
    await user.click(screen.getByRole("button", { name: "Room settings" }));
    await user.click(screen.getByRole("button", { name: "Send feedback" }));
    const dialog = screen.getByRole("dialog", { name: "Send feedback" });
    await user.type(within(dialog).getByRole("textbox"), "hello");
    await user.click(within(dialog).getByRole("button", { name: "Send" }));
    expect(await within(dialog).findByRole("alert")).toHaveTextContent("Try again in an hour.");
    expect(within(dialog).getByRole("textbox")).toHaveValue("hello");
  });

  it("opens the Sounds sheet to pick ambience and mute sound effects", async () => {
    const { user } = await renderApp();
    const button = screen.getByRole("button", { name: "Sounds" });
    await user.click(button);
    let dialog = screen.getByRole("dialog", { name: "Sounds" });
    expect(within(dialog).getByRole("button", { name: "Off" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await user.click(within(dialog).getByRole("button", { name: "Rain" }));
    expect(within(dialog).getByRole("button", { name: "Rain" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(JSON.parse(window.localStorage.getItem("studysquad.sounds")!)).toMatchObject({
      ambience: "rain",
    });

    const effects = within(dialog).getByRole("switch", { name: "Sound effects" });
    expect(effects).toHaveAttribute("aria-checked", "true");
    await user.click(effects);
    expect(effects).toHaveAttribute("aria-checked", "false");
    expect(window.localStorage.getItem("studysquad.soundsMuted")).toBe("1");

    await user.click(within(dialog).getByRole("button", { name: "Done" }));
    expect(screen.queryByRole("dialog", { name: "Sounds" })).not.toBeInTheDocument();

    await user.click(button);
    dialog = screen.getByRole("dialog", { name: "Sounds" });
    expect(within(dialog).getByRole("button", { name: "Rain" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    window.localStorage.clear();
  });

  it("shows server errors without losing the room", async () => {
    const { gateway, user } = await renderApp();
    vi.spyOn(gateway, "addGoal").mockRejectedValueOnce({
      code: 1001,
      message: "You can have up to 8 open goals.",
    });
    const panel = screen.getByRole("region", { name: "Your session" });
    await user.click(within(panel).getByRole("button", { name: "Add a goal" }));
    await user.type(within(panel).getByLabelText("New goal"), "One more{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent("You can have up to 8 open goals.");
    await user.click(screen.getByRole("button", { name: "Dismiss" }));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.getByRole("timer")).toBeInTheDocument();
  });

  it.each([false, true])(
    "offers Keep going with the session buttons in the long break (phone: %s)",
    async (phone) => {
      mockViewport(phone);
      const gateway = await DemoGateway.create({ bots: false, elapsedMinutes: 0 });
      const snapshot = await gateway.getSnapshot();
      const endsAt = gateway.now() + 10 * 60_000;
      vi.spyOn(gateway, "getSnapshot").mockResolvedValueOnce({
        ...snapshot,
        me: { ...snapshot.me, keepGoingEndsAt: endsAt },
      });
      const keepGoing = vi
        .spyOn(gateway, "keepGoing")
        .mockResolvedValueOnce({ ...snapshot.me, keepGoingEndsAt: 0 });
      const user = userEvent.setup();
      render(<App gateway={gateway} />);

      const button = await screen.findByRole("button", { name: /^Keep going · (9:59|10:00)$/ });
      if (phone) {
        // On phones it takes Leave timer's spot in the bottom bar.
        const bar = screen.getByRole("navigation", { name: "Session" });
        expect(within(bar).getAllByRole("button")[1]).toBe(button);
      }
      await user.click(button);
      expect(keepGoing).toHaveBeenCalledOnce();
      await waitFor(() =>
        expect(screen.queryByRole("button", { name: /^Keep going/ })).not.toBeInTheDocument(),
      );
    },
  );

  it("offers a retry when the room can't load", async () => {
    const gateway = await DemoGateway.create({ bots: false, elapsedMinutes: 0 });
    const spy = vi.spyOn(gateway, "getSnapshot").mockRejectedValueOnce(new Error("offline"));
    render(<App gateway={gateway} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(/Couldn't reach Study Squad/);
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(await screen.findByRole("timer")).toBeInTheDocument();
    expect(spy).toHaveBeenCalledTimes(2);
  });

  it("opens the progress screen and comes back", async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole("button", { name: "Your progress" }));
    expect(await screen.findByText("5 day streak")).toBeInTheDocument();
    expect(screen.getByText("1 freeze left")).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Focus time, last 5 weeks" }).children).toHaveLength(
      35,
    );
    const quests = screen.getByRole("region", { name: "Weekly quests" });
    expect(within(quests).getAllByRole("progressbar")).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "Back to the room" }));
    expect(await screen.findByRole("timer")).toBeInTheDocument();
  });

  it("shows a freeze day as frozen even when it has unfinished focus time", async () => {
    const { gateway, user } = await renderApp();
    const progress = await gateway.getProgress();
    // Wed and Thu counted, Fri had focus time but no finished session (the freeze
    // covers it), and today has focus time but nothing finished yet.
    const days = progress.days.map((d) => ({ ...d, counted: false, focusMinutes: 0 }));
    const n = days.length;
    days[n - 4] = { ...days[n - 4]!, counted: true, focusMinutes: 60 };
    days[n - 3] = { ...days[n - 3]!, counted: true, focusMinutes: 60 };
    days[n - 2] = { ...days[n - 2]!, focusMinutes: 20 };
    days[n - 1] = { ...days[n - 1]!, focusMinutes: 10 };
    vi.spyOn(gateway, "getProgress").mockResolvedValue({
      ...progress,
      me: { ...progress.me, streak: 2 },
      days,
    });
    await user.click(screen.getByRole("button", { name: "Your progress" }));
    expect(await screen.findByText("2 day streak")).toBeInTheDocument();
    const cells = screen.getByRole("list", { name: "Focus time, last 5 weeks" }).children;
    const friday = cells[n - 2]!;
    expect(friday).toHaveClass("heat-frozen");
    expect(friday).not.toHaveClass("heat-missed");
    expect(friday).toHaveAccessibleName(`${days[n - 2]!.day}: covered by a freeze`);
    expect(cells[n - 1]).toHaveClass("heat-missed");
    expect(screen.getByText("didn't count", { exact: false })).toBeInTheDocument();
  });

  it("hides the freeze status when there's no streak to protect", async () => {
    const { user } = await renderApp({ activeDaysAgo: [10] });
    await user.click(screen.getByRole("button", { name: "Your progress" }));
    expect(await screen.findByText("0 day streak")).toBeInTheDocument();
    expect(screen.queryByText("1 freeze left")).not.toBeInTheDocument();
    expect(screen.queryByText("Freeze used this week")).not.toBeInTheDocument();
  });

  it("waits for the stats and the leaderboard before showing either, so nothing jumps", async () => {
    const { gateway, user } = await renderApp();
    let releaseProgress!: () => void;
    const progressGate = new Promise<void>((resolve) => (releaseProgress = resolve));
    const getProgress = gateway.getProgress.bind(gateway);
    vi.spyOn(gateway, "getProgress").mockImplementationOnce(async () => {
      await progressGate;
      return getProgress();
    });
    const leaderboard = vi.spyOn(gateway, "getLeaderboard");
    await user.click(screen.getByRole("button", { name: "Your progress" }));
    // The board has loaded, but stays out of sight while the stats are on their way.
    await waitFor(() => expect(leaderboard).toHaveBeenCalledTimes(1));
    await act(() => leaderboard.mock.results[0]!.value);
    expect(screen.queryByRole("region", { name: "Leaderboard" })).not.toBeInTheDocument();
    expect(screen.getByText("Loading…")).toBeInTheDocument();
    // Then both arrive together.
    await act(async () => releaseProgress());
    expect(await screen.findByText("5 day streak")).toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Leaderboard" })).toBeInTheDocument();
    expect(screen.queryByText("Loading…")).not.toBeInTheDocument();
  });

  it("still opens the progress screen when the leaderboard fails to load", async () => {
    const { gateway, user } = await renderApp();
    vi.spyOn(gateway, "getLeaderboard").mockRejectedValueOnce(new Error("offline"));
    await user.click(screen.getByRole("button", { name: "Your progress" }));
    expect(await screen.findByText("5 day streak")).toBeInTheDocument();
    const board = screen.getByRole("region", { name: "Leaderboard" });
    expect(within(board).getByRole("button", { name: "Try again" })).toBeInTheDocument();
  });

  it("keeps progress and the leaderboard live while the room updates", async () => {
    const { gateway, user } = await renderApp();
    const progress = vi.spyOn(gateway, "getProgress");
    const leaderboard = vi.spyOn(gateway, "getLeaderboard");
    await user.click(screen.getByRole("button", { name: "Your progress" }));
    await screen.findByText("5 day streak");
    await waitFor(() => expect(leaderboard).toHaveBeenCalledTimes(1));
    expect(progress).toHaveBeenCalledTimes(1);
    // Anything that changes the room, like a focus minute ticking by, reloads both.
    await act(() => gateway.addGoal("Pushed from elsewhere"));
    await waitFor(() => expect(progress).toHaveBeenCalledTimes(2));
    await waitFor(() => expect(leaderboard).toHaveBeenCalledTimes(2));
    expect(leaderboard).toHaveBeenLastCalledWith("minutes", "week");
  });

  it("shows badges, keeps secrets hidden, and lets you restyle your card", async () => {
    const { user } = await renderApp({ badges: ["squad-up", "first-session"] });
    await user.click(screen.getByRole("button", { name: "Your progress" }));
    const shelf = await screen.findByRole("region", { name: "Badges" });
    expect(within(shelf).getByRole("button", { name: "First Steps, earned" })).toBeInTheDocument();
    expect(within(shelf).getByRole("button", { name: "Night Owl, locked" })).toBeInTheDocument();
    expect(
      within(shelf).getAllByRole("button", { name: "Secret badge, not found yet" }).length,
    ).toBeGreaterThan(10);
    expect(within(shelf).queryByText("Three O'Clock Club")).not.toBeInTheDocument();

    await user.click(within(shelf).getByRole("button", { name: "Squad Up, earned" }));
    const detail = within(shelf).getByRole("region", { name: "Badge details" });
    expect(detail).toHaveTextContent("Finish your first round on the room timer.");
    await user.click(within(detail).getByRole("button", { name: "Show on my card" }));
    await waitFor(() =>
      expect(within(shelf).getByRole("button", { name: "Show my newest instead" })).toBeEnabled(),
    );
    expect(within(shelf).getByLabelText("On your card")).toHaveTextContent("Squad Up");

    // Level 7 in the demo: Ember is unlocked, Gold needs level 8.
    const styles = screen.getByRole("radiogroup", { name: "Card style" });
    expect(within(styles).getByRole("radio", { name: /Gold/ })).toBeDisabled();
    await user.click(within(styles).getByRole("radio", { name: /Ember/ }));
    await waitFor(() =>
      expect(within(styles).getByRole("radio", { name: /Ember/ })).toHaveAttribute(
        "aria-checked",
        "true",
      ),
    );
  });

  it("shows badge details right below the tapped badge, with a Replay for earned ones", async () => {
    const { user } = await renderApp({ badges: ["squad-up", "first-session"] });
    await user.click(screen.getByRole("button", { name: "Your progress" }));
    const shelf = await screen.findByRole("region", { name: "Badges" });

    const tile = within(shelf).getByRole("button", { name: "Squad Up, earned" });
    await user.click(tile);
    const detail = within(shelf).getByRole("region", { name: "Badge details" });
    // The details are the very next item in the grid after the tapped badge.
    expect(tile.closest("li")?.nextElementSibling).toContainElement(detail);
    // Replay sits in the box's header, Show on my card at the bottom.
    const buttons = within(detail).getAllByRole("button");
    expect(buttons.map((b) => b.textContent)).toEqual(["Replay", "Show on my card"]);
    expect(within(detail).getByRole("button", { name: "Replay" })).toHaveClass(
      "badge-detail-replay",
    );

    await user.click(within(detail).getByRole("button", { name: "Replay" }));
    const moment = screen.getByRole("dialog", { name: "Squad Up" });
    await user.click(within(moment).getByRole("button", { name: "Nice!" }));
    expect(screen.queryByRole("dialog", { name: "Squad Up" })).not.toBeInTheDocument();

    // Locked badges can't be replayed.
    await user.click(within(shelf).getByRole("button", { name: "Night Owl, locked" }));
    const locked = within(shelf).getByRole("region", { name: "Badge details" });
    expect(locked).toHaveTextContent("Not earned yet");
    expect(within(locked).queryByRole("button", { name: "Replay" })).not.toBeInTheDocument();
  });

  it("uses the phone layout with a bottom action bar on small screens", async () => {
    mockViewport(true);
    const { user } = await renderApp();
    const bar = screen.getByRole("navigation", { name: "Session" });
    await user.click(within(bar).getByRole("button", { name: "Start focusing" }));
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Start focusing" }),
    );
    await waitFor(() =>
      expect(within(bar).getByRole("button", { name: "Leave timer" })).toBeInTheDocument(),
    );
    // The round pill stays on phones; the row skips "Room" since the clock already says it.
    expect(screen.getByText("Round 1 of 4")).toBeInTheDocument();
    expect(screen.getByRole("listitem", { name: /You, Room timer/ })).not.toHaveTextContent("Room");
  });

  it("turns the app break teal for your break and back when focus starts", async () => {
    const { user } = await renderApp({ focusMinutes: 0.02, breakMinutes: 0.05 });
    await user.click(screen.getByRole("button", { name: "Join room timer" }));
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Start focusing" }),
    );
    const root = document.documentElement;
    expect(root).not.toHaveAttribute("data-break");
    await waitFor(() => expect(root).toHaveAttribute("data-break"), { timeout: 4_000 });
    await waitFor(() => expect(root).not.toHaveAttribute("data-break"), { timeout: 6_000 });
  });

  it("celebrates the round end without a break screen", async () => {
    const { user } = await renderApp({ focusMinutes: 0.02, breakMinutes: 1 });
    await user.click(screen.getByRole("button", { name: "Join room timer" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Start focusing" }));
    await waitFor(
      () =>
        expect(
          screen
            .getAllByRole("status")
            .some((s) => /Round 1 complete · \d+ finished/.test(s.textContent ?? "")),
        ).toBe(true),
      { timeout: 4_000 },
    );
    // Finishing your first round earns your first badges live, each with its
    // own full-screen moment.
    const unlocked: string[] = [];
    await screen.findByRole("button", { name: "Nice!" });
    while (screen.queryByRole("button", { name: "Nice!" })) {
      const moment = screen.getByRole("button", { name: "Nice!" }).closest("[role=dialog]");
      unlocked.push(moment?.querySelector("h2")?.textContent ?? "");
      await user.click(screen.getByRole("button", { name: "Nice!" }));
    }
    expect(unlocked).toEqual(expect.arrayContaining(["First Steps", "Squad Up"]));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("timer")).toBeInTheDocument();
  });

  it("still plays the unlock when the badge push never arrives", async () => {
    const gateway = await DemoGateway.create({ bots: false, elapsedMinutes: 0 });
    // Like a Root connection that drops the separate badge and status pushes:
    // only the reply to your own action gets through.
    const subscribe = gateway.subscribe.bind(gateway);
    vi.spyOn(gateway, "subscribe").mockImplementation((handlers) =>
      subscribe({ ...handlers, badgesEarned: () => {}, myStatus: () => {} }),
    );
    const user = userEvent.setup();
    render(<App gateway={gateway} />);
    await screen.findByRole("timer");
    const panel = screen.getByRole("region", { name: "Your session" });
    await user.click(within(panel).getByRole("button", { name: "Add a goal" }));
    await user.type(within(panel).getByLabelText("New goal"), "Answer one email{Enter}");
    await user.click(await within(panel).findByRole("checkbox", { name: "Answer one email" }));
    const unlocked: string[] = [];
    await screen.findByRole("button", { name: "Nice!" });
    while (screen.queryByRole("button", { name: "Nice!" })) {
      const moment = screen.getByRole("button", { name: "Nice!" }).closest("[role=dialog]");
      unlocked.push(moment?.querySelector("h2")?.textContent ?? "");
      await user.click(screen.getByRole("button", { name: "Nice!" }));
    }
    expect(unlocked).toEqual(expect.arrayContaining(["Checked Off", "Speedrun"]));
  });

  it("keeps each unlock up until closed, and only then starts the next", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const gateway = await DemoGateway.create({ bots: false, elapsedMinutes: 0 });
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<App gateway={gateway} />);
    await screen.findByRole("timer");
    const panel = screen.getByRole("region", { name: "Your session" });
    await user.click(within(panel).getByRole("button", { name: "Add a goal" }));
    await user.type(within(panel).getByLabelText("New goal"), "Answer one email{Enter}");
    await user.click(await within(panel).findByRole("checkbox", { name: "Answer one email" }));
    await screen.findByRole("button", { name: "Nice!" });
    const unlocked: string[] = [];
    while (screen.queryByRole("button", { name: "Nice!" })) {
      // One moment at a time, still up long after its show has ended.
      const name = document.querySelector(".unlock h2")?.textContent ?? "";
      await act(async () => {
        await vi.advanceTimersByTimeAsync(60_000);
      });
      expect(document.querySelectorAll(".unlock")).toHaveLength(1);
      expect(document.querySelector(".unlock h2")).toHaveTextContent(name);
      unlocked.push(name);
      await user.click(screen.getByRole("button", { name: "Nice!" }));
    }
    expect(unlocked).toEqual(expect.arrayContaining(["Checked Off", "Speedrun"]));
  });

  it("plays a finished timer's unlocks from the break result alone", async () => {
    const gateway = await DemoGateway.create({
      bots: false,
      elapsedMinutes: 0,
      focusMinutes: 0.02,
      breakMinutes: 1,
    });
    // Only the break result gets through: no badge or status push.
    const subscribe = gateway.subscribe.bind(gateway);
    vi.spyOn(gateway, "subscribe").mockImplementation((handlers) =>
      subscribe({ ...handlers, badgesEarned: () => {}, myStatus: () => {} }),
    );
    const user = userEvent.setup();
    render(<App gateway={gateway} />);
    await user.click(await screen.findByRole("button", { name: "Join room timer" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Start focusing" }));
    const unlocked: string[] = [];
    await screen.findByRole("button", { name: "Nice!" }, { timeout: 4_000 });
    while (screen.queryByRole("button", { name: "Nice!" })) {
      const moment = screen.getByRole("button", { name: "Nice!" }).closest("[role=dialog]");
      unlocked.push(moment?.querySelector("h2")?.textContent ?? "");
      await user.click(screen.getByRole("button", { name: "Nice!" }));
    }
    expect(unlocked).toEqual(expect.arrayContaining(["First Steps", "Squad Up"]));
  });

  it("deletes my data after a confirmation and starts fresh", async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole("button", { name: "Join room timer" }));
    await user.type(
      within(screen.getByRole("dialog")).getByLabelText("Goals for this session"),
      "Delete me",
    );
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Start focusing" }),
    );
    await screen.findByRole("listitem", { name: /You, Room timer/ });

    await user.click(screen.getByRole("button", { name: "Your progress" }));
    await user.click(await screen.findByRole("button", { name: "Delete my data" }));
    const confirm = screen.getByRole("alertdialog", { name: "Confirm delete" });
    expect(confirm).toHaveTextContent("can't be undone");
    await user.click(within(confirm).getByRole("button", { name: "Delete everything" }));

    expect(await screen.findByRole("timer")).toBeInTheDocument();
    expect(screen.queryByRole("listitem", { name: /You,/ })).not.toBeInTheDocument();
    const panel = screen.getByRole("region", { name: "Your session" });
    expect(within(panel).getByText("0 / 200 XP")).toBeInTheDocument();
    expect(within(panel).queryByText("Delete me")).not.toBeInTheDocument();
  });

  it("can cancel deleting my data", async () => {
    const { user } = await renderApp();
    await user.click(screen.getByRole("button", { name: "Your progress" }));
    await user.click(await screen.findByRole("button", { name: "Delete my data" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.getByRole("button", { name: "Delete my data" })).toBeInTheDocument();
    expect(screen.getByText("5 day streak")).toBeInTheDocument();
  });
});

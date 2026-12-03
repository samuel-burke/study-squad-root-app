# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org).

## [Unreleased]

### Added

- Study Squad now speaks Spanish, Portuguese (Brazil), French and German. It follows your device language, and you can pick your own under **Your language** in Room settings. Admins can set a **Community language** in App settings for members whose device language isn't one of these. Numbers and dates follow your language too. Squad bot posts in the channel are still in English.
- 25 more languages, machine translated: Italian, Dutch, Polish, Turkish, Russian, Ukrainian, Czech, Swedish, Danish, Norwegian, Finnish, Greek, Romanian, Hungarian, Indonesian, Malay, Vietnamese, Thai, Filipino, Hindi, Bengali, Japanese, Korean and Chinese (Simplified and Traditional). Each one loads only when someone uses it, so the app opens just as fast.

### Fixed

- A day saved by a streak freeze shows ice blue on the Progress calendar even when it had some unfinished focus time. Before, it showed the pale focus color, so the used freeze looked missing.

## [0.7.3] - 2026-11-15

Breaks end properly again.

### Fixed

- After a room break, the app switches back from break teal to your color, and the focus chime plays again. Music also comes back from its break fade on time.

## [0.7.2] - 2026-11-15

No more round complete screen, a break that turns the whole app teal, and sound and phone fixes.

### Fixed

- On phones, the high-five and fire buttons sit on their member's card again and respond to taps, and high-fives you receive float across the screen again.
- A break or focus starting plays one chime again, not two: the countdown's last second is a tick, not a second chime.
- The countdown clock flips its seconds on the same beat as the ticks, instead of up to a quarter second after them.

### Changed

- Member cards no longer show a break countdown; the clock already shows it.
- During your break the whole app switches to break teal (the timer, buttons, boss card, XP bar and more), and goes back to your tier color when focus starts.
- Member cards no longer show a high-five count. High-fives and fires pop up only on the receiver's screen, and the squad bot's break recap still counts them.
- Button clicks are half as loud.
- The round complete screen is gone. When a round ends, the room's "Round complete" toast is shorter and now shows the XP you earned, and the room stays in view.
- Keep going sits with the session buttons in the long break instead of a banner over the top of the screen. On phones it takes Leave timer's spot in the bottom bar.

## [0.7.1] - 2026-11-15

Keyboard shortcuts, a new sound pack, badge details on profiles, and a cleaner room.

### Added

- A small Replay link under Nice! on every badge unlock plays the animation and its sound again from the start.
- Keyboard shortcuts for the main actions (F to start focusing, S for a solo timer, G for goals, M for sounds, P for progress and more), a "?" list of them, and arrow keys inside every pick-one group, list and grid.
- On a profile, tapping a badge opens its details right below it. On your own profile you can also Replay it and put it on or take it off your card.

### Fixed

- A streak calendar day covered by the weekly freeze now shows as frozen even if it also had unfinished focus time.

### Changed

- New UI sounds from the Study Squad Audio Pack (CC0) for focus and break starts and ends, the countdown, button taps, and members joining or leaving the board.
- The color tier unlock hum is louder.
- The sparkle glints on the 3D platinum and secret medals are gone.
- Opening Start focusing no longer jumps the cursor into the goal box, so the phone keyboard doesn't pop up (the F shortcut still does).
- Cleaner room: the goals card no longer shows the "XP for each goal" line, and the combo inside the clock only shows while someone is on a room timer.
- Cleaner room: removed the header round pill on desktop (phones keep it), the "in the room" count, the "Posts in #channel" line, the room timer chip on member cards (Solo and Break chips stay) and the boss explainer paragraph.
- The badge a member shows on their card now sits on the corner of their avatar instead of next to their name.
- Member cards no longer show weekly rank chips; the leaderboard has the ranks.
- People on a solo timer are grouped under Solo like another table, and only they see their solo countdown.
- The live demo starts you on the room timer as a returning member, so your first cycle unlocks one thing per round (Full House, the Blaze color tier, the boss and level 8, Full Cycle) instead of a pile of badges at once.
- The boss defeated moment lands with a heavy thud instead of breaking glass.
- Until you join, the room timer's ring and round pill are grey, so the room's clock doesn't look like your own session.

## [0.7.0] - 2026-11-12

Color tiers that change the app's accent as your focus hours grow, a neon ring badge for each tier, 11 new badges, and a bigger combo for big groups.

### Added

- Color tiers. Your lifetime focus hours in the community set your tier: Spark (0h), Ember (10h), Blaze (50h), Nebula (150h), Supernova (400h) and Starlight (1,000h). The whole app's accent follows your tier, glowing more at each step, and the streak card shows how far you are from the next one.
- A neon ring badge for each tier after Spark, with its own unlock moment: the ring fills like the timer, flickers on and glows, to its own hum. Credits are in CREDITS.md.
- 4 platinum badges: Thousand Hour Club (1,000 hours), Room Legend (250 room rounds), Goal Legend (500 goals) and Raid Leader (50 weekly bosses).
- 7 secret badges for fun dates and math and coding jokes.
- The owner-only self-test report now includes startup timings, to find out what makes cold starts on Root slow.

### Fixed

- The study clock keeps counting down smoothly while music is playing. It used to freeze and jump, because each music progress update restarted the clock's timer before it could tick.
- Rotating your phone after a badge unlock or the boss defeated moment has finished no longer squashes the medal. The last frame is redrawn to fit the new screen shape.

### Changed

- The combo now adds 0.2x per extra person with no cap (6 people is 2.0x, 11 is 3.0x). Study Group now needs 1.6x (4 people) and Full House 2.0x (6 people).
- Three O'Clock Club and 1337 now count any finished session that is going at 3:00am or 13:37, not only ones that start or end then.

## [0.6.1] - 2026-11-12

Your username on the leaderboard, steadier phone header, sturdier profile pictures, and badge moments that wait for you.

### Fixed

- The home page leaderboard, the top 3 podium and your own profile now show your Root username instead of "You".
- On phones, the round pill and the top buttons (voice, sounds, progress, settings) now share one row in every phase. The buttons used to slide left once a session started, the pill used to drop to its own line, and on large phones like the iPhone Pro Max the settings button could be cut off. To make room, phones hide the logo and the idle pill says "Timer free".
- Profile pictures that fail to load, which happens often on mobile, now show the last copy that loaded on your device instead of initials, and saved pictures appear right away when the app opens. A picture that fails keeps being retried, waiting a little longer each time, instead of giving up after one retry.
- The date picker for scheduling a session lines up with the name field again instead of hanging off to the right (Safari and the Root mobile app).

### Changed

- The live demo's members now have profile pictures (a cat, a dog, a sports car and so on), like a real Root community.
- Badge unlocks and the boss defeated moment now stay open until you close them (Nice!, a tap anywhere, or Escape) instead of closing by themselves. When you earn several badges at once, the next one's animation and music only start after you close the one before.
- The privacy policy now says each device may keep a copy of the last profile picture it loaded (effective November 12, 2026).

## [0.6.0] - 2026-11-12

Recorded sound effects for badge and boss moments, a streak calendar that shows which days counted, a tidier room, and badge polish.

### Added

- Quiet recorded sound effects under the badge and boss moments, on their actions: a thud when a medal lands, whooshes as it moves, a spotlight and rising tension for gold, crackle and a lightning strike for platinum, twinkles as secret stars light, and glass when the boss card shatters. Credits are in CREDITS.md.
- The progress calendar now outlines days that had focus time but no finished session, with a "didn't count" key. When today hasn't counted yet, a hint under the calendar says how to keep (or start) your streak.

### Fixed

- The silver badge medal now lands on the music's hit. It used to arrive about half a second early.
- On 3D platinum and secret medals, the back now lines up with the front on every shape (no offset shield or doubled gem edges).
- Redrew the rocket (its thruster is attached and it has fins), four-leaf clover and scroll badge icons.

### Changed

- A tidier room: the New table button is gone (start a table from the Start focusing sheet), scheduled sessions moved into that sheet's new Later tab (replacing the Up next card), and the combo shows inside the timer ring instead of its own card.
- The boss card hides as soon as the boss is defeated and comes back when the next boss arrives.
- Sound effects, chimes and the badge and boss moments now play at half the volume. The study music and ambience are unchanged.
- The bronze badge unlock no longer starts with a jolt: the medal and its music now ease in over a one second intro.
- Gold and platinum unlocks start as a true dark silhouette. Gold lights up as it rises; platinum stays dark until just before the hit.
- The blue laurel around platinum badges is gone.
- The website now has a live demo you can try in the browser (1-minute rounds, marked DEMO), and publishes test coverage for a README badge.
- Each upload to Root now also publishes a GitHub release with that version's changelog as its notes.
- The README has a new header with status badges, a live demo link and an animated preview, plus a Highlights section. The full feature list is folded below a shorter summary.

## [0.5.1] - 2026-11-11

Sharper badge engravings.

### Fixed

- The icon engraved into a 3D medal in a badge unlock is now sharp. It was drawn small and stretched, so its edges looked blocky.

## [0.5.0] - 2026-11-11

A music player with bundled lo-fi tracks and ambience, a boss defeated moment, and colored badges.

### Added

- Some badges now come in their own colors: Saved by the Freeze is ice, Night Owl is purple, Early Bird is sunrise orange, Comeback is green and Power Day is electric blue, and their unlock moment is lit to match. Rarity is unchanged.
- A full-screen moment when the room defeats the weekly boss, set to about 15 seconds of its orchestral swell: the boss card shakes as the last hit drains its HP, shatters on the hit, and a gold boss slayer medal rises in 3D. Badges the boss earned unlock right after it.
- Sounds sheet behind the speaker button: a music player with 20 calm lo-fi tracks by HoliznaCC0 (CC0), with play/pause, skip, shuffle, mood chips and a track list, plus ambience you can layer under the music (rain, storm, café, fireplace, forest), each with its own volume. Both fade out on breaks unless "Pause on breaks" is off. A small now-playing bar sits under the timer while music plays. Everything ships inside the app, so no outside requests are made. Credits are in client/src/assets/music/CREDITS.md and client/src/assets/ambient/CREDITS.md.

### Fixed

- On the 3D badge medals, the number bubble no longer sinks behind the raised rim.

### Changed

- After a badge lands, it sways gently instead of turning, and gold no longer does a second full spin.
- Gold and platinum badges no longer have ribbon tails.
- On the 3D medal in a badge unlock, the badge's icon is engraved into the face.
- Platinum unlocks start almost dark: the medal is a silhouette in the beam until the hit lights it up.

## [0.4.1] - 2026-11-11

Cinematic badge unlocks with recorded orchestral music, plus a preview of the music player for the test server.

### Added

- Preview, test server only (#12): a new Sounds sheet behind the speaker button. It has a music player (play/pause, next/previous, shuffle, genres, a track list) and ambience you can layer under the music (rain, storm, café, fireplace, forest), each with its own volume. Both fade out on breaks unless you turn off **Pause on breaks**. A small now-playing bar sits under the timer while music plays. Settings are saved per device. Not ready for public release: the ambience files are silent placeholders, the music site has no track list yet (the player shows "Music isn't available right now"), and the privacy policy and SECURITY.md don't mention the music site yet. The music site is only requested when someone opens the Sounds sheet.
- An owner-only **Test hosted audio** button in the self-test panel checks whether Root lets the app play audio from the music site (samuel-burke.github.io/study-squad-music).

### Changed

- Badge unlocks are now short cinematics set to recorded orchestral music, one track per tier, from 5 seconds for bronze to about 12 for platinum and secret. Each tier builds up its own way before the music hits: light gathers for silver, gold rises spinning from below, platinum comes down a beam of light, and stars trace a secret badge's gem before collapsing into it. The medal is now a solid 3D piece in metal, thicker and shinier for harder tiers.
- The weekly boss going down plays an orchestral victory swell instead of the synth fanfare.
- Sound credits are in CREDITS.md.

## [0.4.0] - 2026-11-11

Study tables, scheduled sessions, streak freeze fixes and developer chat commands.

### Added

- Study tables (#10). Anyone can start a named table in the room, like "Calc II", with its own 25/5 or 50/10 timer, and tap **Sit here** to move between tables. The combo belongs to the whole room, so everyone at every table counts toward it. Once a second table exists the board splits into a section per table, yours first, plus a Solo section. Up to 8 tables at once, and an empty table closes on its own.
- Scheduled sessions (#11). Anyone can schedule a study session, like "Sunday exam cram, 7pm", from the new **Up next** card in the room. Study Squad posts it in the bot messages channel, members tap **I'm in**, and when it starts a reminder posts in the channel and @mentions everyone who's in. Only the person who scheduled a session can cancel it.
- Developer chat commands, for the developer only: `!smoke` runs the self-test from chat, `!preview …` plays a badge, level-up, break, high-five, "Keep going?" or celebration on the developer's own screen, and, with the new **Developer test mode** app setting on, commands set XP, level, streak and badges, drive the boss and the room timer, start a 1-minute test round, post the recap, jump the game clock forward and wipe a test community's data with `!reset confirm`. See docs/TESTING.md.
- Self-test checks can now be skipped (shown as –) when they don't apply, such as the push check when the app isn't open.
- Days a streak freeze covered show in ice blue on the Progress heatmap, with a small key underneath.

### Changed

- The Progress heatmap is laid out in Monday-to-Sunday weeks with weekday letters on top, and today has an outline. Before, it was the last 35 days in rows of seven, so the columns weren't weekdays.

### Fixed

- The freeze chip no longer says "1 freeze left" when this week's freeze is already holding up your streak because you missed a day. It now says "Freeze used this week".
- The freeze chip is hidden on a 0 day streak, since there's nothing for a freeze to protect.

## [0.3.12] - 2026-11-06

Break challenge fixes, no cap on high-fives, and tighter locks on the developer self-test.

### Changed

- High-fives have no per-teammate cap any more: every 👋 and 🔥 counts. The usual rate limit on member actions still stops spam.
- The break challenge never repeats the one from the last break, and challenges are plain words without emojis.

### Fixed

- The break challenge only shows on breaks. Before, it could stay on screen into study time.

### Security

- Room settings no longer shows anyone their Root user id. The self-test still opens only for the user ids in `SELF_TEST_USER_IDS`, in any community.
- Self-test runs are at least a minute apart.
- The fake Root host used by the tests only listens on your own machine, since its test controls have no login.

## [0.3.11] - 2026-11-06

No changes for players. Behind the scenes, much better testing against the real Root before each release.

### Testing

- CI builds the real Root package on every push and starts its server against a fake Root host before anything is uploaded. It fails if any copy of the networking code in the package is stale, which is what crashed 0.3.0 and 0.3.1. Run it yourself with `npm run smoke:package`.
- A second end-to-end suite, `npm run test:e2e:root`, runs the real server, database and Root client code on a fake Root host, with several members open at once. It covers live joins and the combo, settings saved in Root, personal round results and the daily recap job. Each test fails if its old Root bug comes back.
- **Self-test panel** (developer only). Room settings has a Self-test section for the Root user ids in the `SELF_TEST_USER_IDS` secret. It checks versions, settings, the database, pushes, jobs, channels and members live on Root, and copies a report. Run it in your staging community before each release (see docs/TESTING.md).

## [0.3.10] - 2026-11-06

High-fives and a shared challenge on breaks, and busy rooms that run lighter.

### Added

- **Break high-fives.** On a break, tap a teammate who's also on a break to send them a 👋 or 🔥. Each person can high-five each teammate once per break, and it floats up on their screen only.
- **Break challenge.** Each break shows one shared screen-free challenge with a Done button that ticks your card. When the break ends, the squad bot's back-to-study post says how many did the challenge and who got the most high-fives. Neither gives XP.

### Fixed

- Squad bot: when several people unlock badges at the same moment, such as the end of a round in a busy room, the bot now sends one "New badges" post listing them (the first 10 by name, then a count) instead of a post each. In a 50-person test that was 50 posts at once. One person on their own still gets their own post.
- Busy rooms send far less data. When lots happens at once (everyone joining, or ticking off goals together), the room screen update now goes out at most once a second with the latest state, instead of once per change to every device. In a 50-person test, 50 goals ticked in one second went from 2,500 room updates (about 10 MB) to a couple.

## [0.3.9] - 2026-11-05

This week's top 3 on the room screen, fairer goal XP, a confirm step before joining voice, and phone layout fixes.

### Added

- "Race to the top" on the room screen: this week's top 3 by focus time, as a card above the boss on desktop and a one-line strip under the timer on phones. Tap it to open the full leaderboard.

### Changed

- The leaderboard is now at the top of the progress page instead of under the badges.
- Join voice now asks first, so a stray tap doesn't drop someone into the call.
- Goal XP: only the first 5 goals finished each day pay +25 XP. Later goals still tick and count for stats, quests and badges, but pay nothing, so goals can't be farmed for XP now that there's no daily cap. The hint under your goals and the break's Done button show this.

### Removed

- The "Voice channel name" App setting. Pick the voice channel in the app's Room settings instead (admins only).

### Fixed

- On phones the header shows only the logo, so the round pill no longer covers the "Study Squad" title. On phones up to 420px wide (most iPhones) the round pill moves below the buttons, so the settings button is no longer pushed off the right edge.
- Avatars no longer get stuck on "?". Profile lookups that fail are retried, pictures Root can't load fall back to initials, and a member who hasn't loaded yet shows a blank bubble.

## [0.3.8] - 2026-11-05

Fewer settings to think about: built-in boss names, no XP cap and a simpler squad bot. Voice stays, with a new channel dropdown.

### Added

- Support contacts: the feedback box now shows how to reach the developer (hello@samuelburke.dev, or @5amuel on Root), and the website has a new support page.
- Light mode. Study Squad now matches the light or dark theme picked in Root, and switches live when it changes. Outside Root (the demo) it follows the device setting. The full-screen badge unlock keeps its dark spotlight in both themes.
- Goals: a "Clear completed" button removes every finished goal at once. XP, stats and badges already earned stay.
- Goals: edit a goal's text with the pencil button. Enter saves, Escape cancels.
- Goals: finished goals fold into a "Finished (n)" row and show how long they took, from adding to ticking off.
- Goals: drag a goal by its handle to reorder (or use the arrow keys on the handle). The top goal is the one on your card.
- Admins can pick the voice channel from a dropdown in the app's Room settings. It lists the community's voice channels only (Root's own channel picker shows text channels), saves the pick in the app's database so it survives reloads, and applies it straight away. The "Voice channel name" App setting still works as a fallback when nothing is picked.

### Fixed

- The daily recap now posts on Root. Root hands the scheduled job its time as a number rather than a date, and the recap job failed on it every time.
- After the weekly boss is defeated, the break screen no longer shows boss damage for later sessions. The session that lands the final blow says so.

### Removed

- **Daily XP cap.** Members now keep every XP they earn. The Keep going? check at the end of each cycle already stops a forgotten timer from farming XP all day.
- **Boss name.** Every community gets the week's built-in boss, so strengths and the boss badges always line up. A boss saved under an old custom name is swapped for the week's built-in one on the next settings change, or on Monday.
- **Squad bot personalities.** The Squad bot setting is now a plain on/off, and the bot mixes lines from every personality.

## [0.3.7] - 2026-11-04

The number settings from 0.3.6 now take effect.

### Fixed

- Custom focus minutes, custom break minutes, busy room threshold, daily XP cap and boss base HP now take effect. Root sends number settings as `{ value: n }`, and 0.3.6 ignored that shape, so it fell back to the defaults.

## [0.3.6] - 2026-11-04

A Bot @mentions setting, countdown chirps that stay on the clock, easier voice channel setup, and number fields for numeric settings.

### Added

- **Bot @mentions** setting for admins, next to Bot messages channel. It's off by default, so the Squad bot writes people's names as plain text instead of pinging them. Turn it on to bring the pings back.

### Changed

- Custom focus minutes, custom break minutes, busy room threshold, daily XP cap and boss base HP are now number fields in Root's App settings instead of pickers, so admins can type any whole number in range (focus 5 to 120, break 1 to 30, busy 2 to 100 people, XP cap 50 to 2,000, boss HP 100 to 1,000,000 in steps of 100). The server rounds and clamps whatever it gets, and still reads values saved from the old pickers.
- The privacy policy now says feedback notes are also copied to the developer's private Slack, so they're noticed. The feedback relay posts each note there with a link to its issue.
- The Voice channel name setting now matches more loosely: case, spaces, dashes, emoji and punctuation don't matter, and a unique partial name works too. Room settings in the app shows whether the channel was found and why not. Channel groups the app can't read are skipped instead of breaking the lookup, and the headphones icon keeps working when Root won't make a join link.
- The early countdown chirp now comes at 1 minute left instead of 10 seconds. The last-five-seconds chirps stay the same.

### Fixed

- Countdown chirps no longer drift away from the on-screen clock. They now read the same server clock and end time as the countdown, checking it every second, instead of trusting one long timer that browsers delay in the background and that stops while a device sleeps. A chirp the device missed is skipped rather than played late.

## [0.3.5] - 2026-11-04

Send feedback now reaches the developer, and the privacy policy has its own website.

### Added

- **Send feedback** now works. Under Room settings, members write a note (up to 1,000 characters) and it goes straight to the Study Squad developer, anonymously: only the text and when it was sent, with no name, user or community attached. It arrives as an issue in the developer's private GitHub repo, through a small relay on Vercel (`feedback-relay/`) that keeps the GitHub token out of the app. A note that fails to send waits in the community's app storage and is retried; once sent, its text is deleted. Each member can send 3 an hour. Builds without a feedback destination keep the "Coming soon" box.
- A Study Squad website with a styled copy of the privacy policy, published to GitHub Pages from `PRIVACY.md`. See `docs/WEBSITE.md`.

### Changed

- The privacy policy now lists an email contact, hello@samuelburke.dev, for questions and deletion requests.
- The privacy policy now covers feedback notes.

## [0.3.4] - 2026-11-01

Badge details right where you tap, a Replay button, the bot channel setting up top, and new movie lines for the squad bot.

### Added

- Eight movie-reference lines for the squad bot, like "I'll be back. Right after this round." and "May the focus be with you."
- Squad bot timer posts now start with a heading that says whether it's focus or a break: "📚 Focus · Round 2 of 4", "☕ Break" or "🛋️ Long break".
- A **Replay** button on earned badges in Your progress, in the top right corner of the badge details. It plays that badge's full-screen unlock moment and sound again.

### Changed

- The setting that picks the text channel for bot messages is now called **Bot messages channel** and sits at the top of App settings (Timer and room), instead of "Post updates in" halfway down the list. Your current channel stays picked. Room settings in the app shows it too.
- Tapping a badge in Your progress now shows its details in the row right below it, instead of at the bottom of its category.
- The header now shows the full Study Squad logo.
- Movie lines are no longer rare: each one is as likely as any personality line. Joins and badges get their own movie lines too, like "Hello there!", "The game is afoot!" and "The Force is strong with this one." Sherlock Holmes lines too, like "Elementary, my dear squad."
- Removed sorcery and spooky wording. The squad bot no longer says "The prophecy is being fulfilled" or that textbooks were "summoned". Renamed bosses: Grand Wizard of Excuses is now The Excuse Generator, The Group Project Ghost is The Group Project Freeloader, The Word Count Wraith is The Word Count Wall, The Messy Desk Monster is The Messy Desk Mountain, The Auto-Correct Imp is The Auto-Correct Gremlin, and The Phantom Assignment is The Surprise Assignment.

### Fixed

- Your progress no longer jumps while it loads: the stats and the leaderboard now appear together.

## [0.3.3] - 2026-11-01

Fairer secret badges, a Custom solo timer, and the first release shipped to Root automatically.

### Added

- A **Send feedback** box under Room settings, marked "Coming soon". It can't be filled in or sent yet.
- Continuous deployment: a push to `main` that passes CI uploads a new version to Root by itself, once a `ROOT_AUTH_TOKEN` secret is set. See docs/DEPLOYING.md.
- A **Custom** solo timer length: type any whole number of minutes from 5 to 180. Before this, Deep Thought (42 minutes) and Ultramarathon (3 hours) couldn't be earned, because neither length was on the list.

### Changed

- The Friday the 13th secret badge is now **Luck of the Irish**: finish a session on St. Patrick's Day, March 17.
- Jackpot now unlocks on any total XP ending in 777 (777, 1,777, 2,777 and so on), so missing 777 no longer means missing it for good.

### Fixed

- Squad bot posts now @mention everyone they name. Members whose Root id contains an underscore (most of them) used to show up as plain text.

## [0.3.2] - 2026-10-31

### Fixed

- 0.3.1 still crashed on start in Root with the same `LeaderboardMetric` error, although its package was correct. The generated `@studyroom/gen-*` packages always carried the same version in `package-lock.json`, so Root could keep serving an old copy. Their version now comes from a hash of the `.proto` files, `npm run generate` keeps `package-lock.json` in step, and `npm run verify` fails if it is out of date.

## [0.3.1] - 2026-10-31

### Fixed

- The server crashed on start in Root ("Cannot read properties of undefined (reading 'MINUTES')") when a package was built on top of old generated networking code. `npm run generate` now clears `networking/gen` first, so every build uses fresh code.

## [0.3.0] - 2026-10-30

A chattier, more alive room: the Squad bot, live stats and boss damage, a bigger leaderboard, your own avatar and countdown chirps.

### Added

- Squad bot: Study Squad now chats in the updates channel like part of the study group. It posts when the room timer starts, at each break, when study resumes, when the four rounds are done, when someone joins, and when someone unlocks a badge (secret badges stay a surprise), and it mentions the people studying. It has six personalities (Hype Squad, Drill Sergeant, Chill Friend, Meme Lord, Gamer Mode and Chaos Mode), never repeats itself back to back, and now and then drops a rare surprise line. Admins can turn it off with **Squad bot** and choose its voices with **Squad bot personalities**. Study Squad now asks Root for permission to mention members.
- Each card on the "Focusing now" board shows the member's place on this week's leaderboard (#1, #2…). Members with no minutes yet, or who hid themselves from the leaderboard, show no rank.
- The leaderboard can rank by focus minutes or by XP (focus, goals and quest rewards), and covers this week, this month, this year or all time. Pick with the **Week | Month | Year | All time** and **Minutes | XP** switches above the standings. The rank on each card stays weekly.
- Countdown chirps: one chirp at 10 seconds left, then one each second for the last 5, before each focus block and break ends. Mute silences them.

### Changed

- A new day now starts at 4am in the community's time zone instead of midnight, so a late-night session counts toward the day it began. This moves streaks, the daily XP cap, daily stats and when finished goals leave your list. Weeks start at 4am on Monday, so weekly quests, the weekly boss and the leaderboard reset then too. The daily recap still posts at its set clock time.
- The weekly boss takes damage live: every minute someone focuses, their XP hits the boss right away instead of when the session ends. The room's combo bonus still lands when the round ends.
- All XP now counts as boss damage: finishing goals (up to the daily cap) and weekly quest rewards hit the boss too, not just focus.
- Focus minutes and XP are credited every minute while you focus, not only when the session ends. Your XP bar, level, quests, the leaderboard and the rank on each card all move live, and the progress screen refreshes itself while it's open. The combo bonus still lands when the round ends, and totals are exactly what they were before.
- **Admins:** the voice channel is now set by typing its name in **Voice channel name** (Root's channel picker only lists text channels). Check it after updating.
- Your own avatar now shows your Root profile picture on the board, in the break moment and on your profile, instead of a "YOU" bubble, and the Focusing now board shows your Root name instead of "You". Members without a picture still see "YOU".

### Fixed

- The study-start chime now plays on Safari and iOS
- In Root, nothing pushed to just you ever arrived: the break screen after a timer, badge unlocks from a finished timer, and status updates on your other devices. The server now finds your connection reliably.
- Badges earned when a timer finishes also ride on the break result, so their unlock plays even if another push is late.

## [0.2.1] - 2026-10-29

Study together out loud: voice channel support, plus more reliable badge unlocks.

### Added

- Voice channel support: admins pick a voice channel in the new **Voice channel** setting. The room then shows a Join voice button with how many people are in there, and headphones next to anyone in the channel. The talking itself happens in Root's own voice channel.

### Fixed

- A badge you earned could arrive without its unlock moment. Each new badge now plays its unlock once, however the app hears about it.
- The demo starts you with no badges, so your first ones unlock live

## [0.2.0] - 2026-10-29

Weekly goals and rewards: quests, a leaderboard, badges, named bosses, member profiles and sounds.

### Added

- Tap anyone on the board or the weekly leaderboard to see their profile: level, XP, streak and the badges they've earned. Goals and focus history stay private, and someone else's secret badges don't say how they were found.
- Sound cues when a focus block or break starts and ends, with a mute button that is remembered on your device
- Sounds for a round celebration, a boss defeat and a level-up. They wait their turn instead of playing over each other, and the mute button silences them too.
- The weekly boss gets a new random funny name each week from a built-in list when the "Boss name" setting is blank (now the default). A name set by an admin still wins.
- Each boss has a strength from 0.5x to 2x that fits its name (a final exam is tougher than a pop quiz), and the list averages 1x. Its HP and its loot both scale with strength. This turns on the Giant Slayer and Survived Finals badges.
- Weekly leaderboard on the progress screen, ranked by focus minutes and reset every Monday in the community time zone. Members can hide themselves, which also keeps them out of recap rankings.
- The daily recap lists the week's top 3 by focus minutes (admin setting **Leaderboard in recap**, on by default)
- Weekly quests on the progress screen: three rotating quests each week that reset on Monday and pay a small XP bonus, plus the three quest badges
- "Keep going?" at the end of each room cycle (#6): during the final long break, tap to roll straight into the next cycle instead of rejoining. If you don't tap, the cycle ends your session as before, and you keep everything you earned.
- Badges (#9): 60+ permanent badges for streaks, levels, focus time, room rounds and combos, goals and the weekly boss, including the Early Bird, Night Owl, Marathon, Comeback and First Boss badges from the progress mockup
- Secret badges: Easter eggs for odd hours, special dates, exact numbers and rare situations, shown as "?" until someone finds them
- Earned badges show on member cards (one per card: your newest, or the one you pick), with a full-screen unlock animation and fanfare that get more epic with each tier
- Card styles: borders and colours unlocked by level (gold at level 8) or by certain badges, picked on the progress screen or left on automatic
- Testing aids: a "100 XP (for testing)" Boss base HP option, and demo URL settings that set the boss, streak, XP and daily cap or replay any badge unlock animation. See [docs/TESTING.md](docs/TESTING.md).

### Changed

- **Admins:** the "Boss HP (focus hours)" setting is gone. Check the new "Boss base HP (XP)" setting (default 10,000) after updating.
- Boss HP and damage are measured in XP instead of focus minutes. Every XP earned focusing (combo included, before the daily cap) is damage. The "Boss HP (focus hours)" setting is replaced by "Boss base HP (XP)", default 10,000. Bosses already in the database convert at 2 XP per minute.
- Boss loot is 100 XP times the boss's strength (50 to 200 XP), up from a flat 50.
- Rewrote the privacy policy in a friendlier, plainer tone, and added weekly quests, the weekly leaderboard (with its opt-out), "Keep going?" taps and the on-device sound mute. It also lists the profile details (level, XP, streak, badges) that other members can see.

### Fixed

- Tapping "Nice!" on a badge unlock skipped the next unlock when several arrived together
- The boss card showed 1.25x strength as "1.3×"
- The room timer retries a wake-up that failed (for example on a locked database) instead of stalling until someone acts
- A failed presence update when a member opens or closes the app is logged instead of crashing the server
- The app still starts when Root's job scheduler is unavailable; only the daily recap is skipped
- Shutdown always closes the database
- The client shows a message with a retry instead of a blank screen if it fails to load or hits a rendering bug

## [0.1.0] - 2026-10-28

First release of **Study Squad: Group Study Timer**, covering the v1 scope.

### Added

- Shared room timer (25/5, 50/10 or custom) with rounds of 4 and a long break, derived from server time so every screen shows the same countdown
- Solo timers that show on the board
- Live focus board with private goals
- Goals with check-off
- XP and levels with a daily cap, combo multiplier, weekly boss with loot
- Streaks with one freeze per week
- Break moment and a room-wide celebration when a round ends
- Progress screen with a five-week heatmap
- Daily recap, busy-room, milestone and boss-defeated posts in a Root channel
- Admin settings through Root's Global Settings
- Demo mode that runs the real engine in the browser
- **Delete my data** on the progress screen: members can erase everything Study Squad stores about them
- Privacy policy (`PRIVACY.md`)
- CI with lint, typecheck, unit, integration and end-to-end tests; CodeQL; dependency review; Dependabot

### Security

- Override `sqlite3` to `^6.0.1` (the Root SDK asks for 5.x) to drop `node-gyp` and `tar@6`, which had high and critical advisories

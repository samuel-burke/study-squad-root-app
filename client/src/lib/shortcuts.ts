import { t } from "../i18n";

/** The keyboard shortcuts, as the "?" sheet lists them. App.tsx binds the single keys. */
export function shortcutGroups(): { title: string; rows: [label: string, keys: string[]][] }[] {
  const s = t.shortcuts;
  return [
    {
      title: s.focus,
      rows: [
        [s.startFocusing, ["F"]],
        [s.startSolo, ["S"]],
        [s.endOrLeave, ["E", "E"]],
        [s.keepGoing, ["Enter"]],
      ],
    },
    {
      title: s.goals,
      rows: [
        [s.openGoals, ["G"]],
        [s.newGoal, ["N"]],
        [s.tickGoal, ["Space"]],
        [s.moveGoal, ["↑", "↓"]],
      ],
    },
    {
      title: s.sound,
      rows: [
        [s.sounds, ["M"]],
        [s.playPause, ["K"]],
        [s.prevNext, ["[", "]"]],
        [s.effects, ["Q"]],
      ],
    },
    {
      title: s.goTo,
      rows: [
        [s.progress, ["P"]],
        [s.profile, ["Y"]],
        [s.settings, [","]],
        [s.joinVoice, ["V"]],
      ],
    },
    {
      title: s.onBreak,
      rows: [
        [s.challengeDone, ["D"]],
        [s.highFiveAll, ["H"]],
      ],
    },
    {
      title: s.anywhere,
      rows: [
        [s.moveAround, ["←", "→", "↑", "↓"]],
        [s.closeBack, ["Esc"]],
        [s.thisList, ["?"]],
      ],
    },
  ];
}

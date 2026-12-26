import { Navbar } from "@/components/layout/Navbar";
import { leadershipStyleDescriptions, type LeadershipStyle, type LeadershipTestData } from "@/lib/tests/leadershipTestData";
import { joinWithAnd, rankStyles, readProfile, type LeadershipScores } from "@/lib/tests/leadershipScoring";
import { DesktopLeadershipResults } from "./DesktopLeadershipResults";
import { PhoneLeadershipResults } from "./PhoneLeadershipResults";
import { formatDay } from "./testFeedback";

interface LeadershipResultsProps {
  testData: LeadershipTestData;
  scores: LeadershipScores;
  onRetry: () => void;
  onBackToSelection?: () => void;
  /** Set when an earlier attempt is reopened from the account, rather than just finished. */
  past?: { date: Date | null };
  /** The stored styles of an attempt from before the scoring changed. Its scores are on another scale. */
  earlierScoring?: { dominantStyle: LeadershipStyle; secondaryStyle: LeadershipStyle };
}

/** What both the phone and the desktop view show. */
export interface LeadershipResultsViewProps {
  /** The main style or styles, or that there is none. */
  name: string;
  /** The small line above the name. */
  overline: string;
  /** How far the result can be trusted. */
  note: { label: string; message: string };
  /** Absent when the answers don't point to one style. */
  styles?: { dominant: LeadershipStyle; secondary: LeadershipStyle; secondaryLabel: string; secondaryNote?: string };
  /** Highest score first; `share` is the length of the bar, 0 to 100. */
  scoreRows: { style: LeadershipStyle; name: string; score: number; share: number; highlighted: boolean }[];
  scoreNote: string;
  /** Replaces the usual "explore more tests" wording. */
  backLabel?: string;
  onRetry: () => void;
  onBackToSelection?: () => void;
}

const nameOf = (style: LeadershipStyle) => leadershipStyleDescriptions[style].name;

const listNames = (styles: LeadershipStyle[]) => joinWithAnd(styles.map(nameOf));

/** Wording for a result scored the current way. */
const readCurrent = (scores: LeadershipScores): Pick<LeadershipResultsViewProps, "name" | "note" | "styles"> => {
  const { ranked, main, name, confidence } = readProfile(scores);
  const [dominant, secondary] = ranked;
  const lead = scores[dominant] - scores[secondary];

  if (main.length === 0) {
    return {
      name,
      note: {
        label: "Too close to call",
        message:
          "Your answers didn't favour one style clearly enough to name it. You may use several styles about equally. If you picked the same option for most statements, retake the test and use the whole scale.",
      },
    };
  }

  if (main.length > 1) {
    return {
      name,
      note: { label: "Joint result", message: `${listNames(main)} scored exactly the same, so ${main.length === 2 ? "both" : "all three"} describe you.` },
      styles: { dominant, secondary, secondaryLabel: "Joint main style", secondaryNote: main[2] && `${nameOf(main[2])} is your third joint style.` },
    };
  }

  const alsoSecond = ranked.slice(2).filter((style) => scores[style] === scores[secondary]);
  return {
    name,
    note:
      confidence === "high"
        ? { label: "Clear result", message: `This style scored ${lead} points above your next highest.` }
        : { label: "Close result", message: `${nameOf(secondary)} scored only ${lead} points lower, so read about both.` },
    styles: {
      dominant,
      secondary,
      secondaryLabel: "Secondary style",
      secondaryNote:
        scores[secondary] <= 50
          ? "Your next highest score, though you didn't agree with this style overall."
          : alsoSecond.length > 0
            ? `${listNames(alsoSecond)} scored the same.`
            : undefined,
    },
  };
};

const LeadershipResults = ({ testData, scores, onRetry, onBackToSelection, past, earlierScoring }: LeadershipResultsProps) => {
  const result = earlierScoring
    ? {
        name: nameOf(earlierScoring.dominantStyle),
        note: {
          label: "Earlier scoring",
          message: "This attempt was scored before we made the test fairer to every style. Retake it for a more accurate result.",
        },
        styles: {
          dominant: earlierScoring.dominantStyle,
          secondary: earlierScoring.secondaryStyle,
          secondaryLabel: "Secondary style",
        },
      }
    : readCurrent(scores);

  const ranked = rankStyles(scores);
  const fullBar = earlierScoring ? Math.max(1, scores[ranked[0]]) : 100;

  const view: LeadershipResultsViewProps = {
    ...result,
    overline: past?.date ? `Your leadership style on ${formatDay(past.date)}` : "Your leadership style",
    scoreRows: ranked.map((style) => ({
      style,
      name: nameOf(style),
      score: scores[style],
      share: Math.max(0, (scores[style] / fullBar) * 100),
      highlighted:
        !!result.styles &&
        (style === result.styles.dominant ||
          style === result.styles.secondary ||
          (!earlierScoring && scores[style] === scores[ranked[0]])),
    })),
    scoreNote: earlierScoring
      ? `${testData.totalQuestions} questions, earlier scoring`
      : `Out of 100, from ${testData.totalQuestions} questions. 50 is neutral.`,
    backLabel: past && "Back to my account",
    onRetry,
    onBackToSelection,
  };

  return (
    <>
      <Navbar />
      <PhoneLeadershipResults {...view} />
      <DesktopLeadershipResults {...view} />
    </>
  );
};

export default LeadershipResults;

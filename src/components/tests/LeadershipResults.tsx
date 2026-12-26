import { Navbar } from "@/components/layout/Navbar";
import type { LeadershipTestData, LeadershipStyle } from "@/lib/tests/leadershipTestData";
import { DesktopLeadershipResults } from "./DesktopLeadershipResults";
import { PhoneLeadershipResults } from "./PhoneLeadershipResults";
import { formatDay } from "./testFeedback";

interface LeadershipResultsProps {
  testData: LeadershipTestData;
  scores: Record<LeadershipStyle, number>;
  dominantStyle: LeadershipStyle;
  secondaryStyle: LeadershipStyle;
  /** Missing on attempts saved before it was stored. */
  confidence?: "low" | "medium" | "high";
  onRetry: () => void;
  onBackToSelection?: () => void;
  /** Set when an earlier attempt is reopened from the account, rather than just finished. */
  past?: { date: Date | null };
}

const LeadershipResults = ({
  testData,
  scores,
  dominantStyle,
  secondaryStyle,
  confidence,
  onRetry,
  onBackToSelection,
  past,
}: LeadershipResultsProps) => {
  const confidenceMeta = {
  high: {
    label: "High Confidence",
    message: "Your responses were consistent and decisive.",
  },
  medium: {
    label: "Moderate Confidence",
    message: "Your results are fairly reliable, but more answers can improve accuracy.",
  },
  low: {
    label: "Low Confidence",
    message: "Answer more questions or avoid neutral responses for clearer results.",
  },
};

  const sortedStyles = (Object.keys(scores) as LeadershipStyle[]).sort(
    (a, b) => scores[b] - scores[a]
  );

  const getStyleImage = (style: LeadershipStyle) => {
    if (style === "laissezFaire") {
      return "/leadership/laissez.webp";
    }
    return `/leadership/${style}.webp`;
  };

  const view = {
    testData,
    scores,
    sortedStyles,
    dominantStyle,
    secondaryStyle,
    confidence: confidence && confidenceMeta[confidence],
    overline: past?.date ? `Your leadership style on ${formatDay(past.date)}` : "Your leadership style",
    backLabel: past && "Back to my account",
    imageFor: getStyleImage,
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
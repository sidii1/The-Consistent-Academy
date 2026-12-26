import { Navbar } from "@/components/layout/Navbar";
import type { LeadershipTestData, LeadershipStyle } from "@/lib/tests/leadershipTestData";
import { DesktopLeadershipResults } from "./DesktopLeadershipResults";
import { PhoneLeadershipResults } from "./PhoneLeadershipResults";

interface LeadershipResultsProps {
  testData: LeadershipTestData;
  scores: Record<LeadershipStyle, number>;
  dominantStyle: LeadershipStyle;
  secondaryStyle: LeadershipStyle;
  confidence: "low" | "medium" | "high";
  onRetry: () => void;
  onBackToSelection?: () => void;
}

const LeadershipResults = ({
  testData,
  scores,
  dominantStyle,
  secondaryStyle,
  confidence,
  onRetry,
  onBackToSelection,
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
    confidenceLabel: confidenceMeta[confidence].label,
    confidenceMessage: confidenceMeta[confidence].message,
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
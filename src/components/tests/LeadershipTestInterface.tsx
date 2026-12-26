import { useRef, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import type { LeadershipTestData, LeadershipStyle } from "@/lib/tests/leadershipTestData";
import LeadershipResults from "./LeadershipResults";
import { DesktopQuestionScreen } from "./DesktopQuestionScreen";
import { PhoneQuestionScreen } from "./PhoneQuestionScreen";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "@/lib/firebase";


type ConfidenceLevel = "low" | "medium" | "high";

interface LeadershipTestInterfaceProps {
  testData: LeadershipTestData;
  onBackToSelection?: () => void;
  onTestComplete?: (result: {
    scores: Record<LeadershipStyle, number>;
    dominantStyle: LeadershipStyle;
    secondaryStyle: LeadershipStyle;
    confidence: ConfidenceLevel;
  }) => void;
}

interface UserResponses {
  [questionId: number]: number;
}

const LIKERT_OPTIONS = [
  { value: 1, label: "Strongly Disagree" },
  { value: 2, label: "Disagree" },
  { value: 3, label: "Neutral" },
  { value: 4, label: "Agree" },
  { value: 5, label: "Strongly Agree" },
];

// Likert → Intent weights
const WEIGHT_MAP: Record<number, number> = {
  1: -2,
  2: -1,
  3: 0,
  4: 1,
  5: 2,
};

const LeadershipTestInterface = ({
  testData,
  onBackToSelection,
  onTestComplete,
}: LeadershipTestInterfaceProps) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userResponses, setUserResponses] = useState<UserResponses>({});
  const [isTestCompleted, setIsTestCompleted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const submitting = useRef(false); // a second tap while saving must not store the attempt twice

const allQuestions = testData.sections.flatMap((s) => s.questions);
const currentQuestion = allQuestions[currentQuestionIndex];
const totalQuestions = allQuestions.length;

const calculateResults = () => {
    const answeredCount = Object.keys(userResponses).length;
    const nonNeutralCount = Object.values(userResponses).filter(
      (v) => v !== 3
    ).length;

    // Use raw cumulative scores instead of normalized scores
    const scores: Record<LeadershipStyle, number> = {
      autocratic: 0,
      democratic: 0,
      laissezFaire: 0,
      transformational: 0,
      transactional: 0,
      servant: 0,
      situational: 0,
      coaching: 0,
      visionary: 0,
      bureaucratic: 0,
    };
    
    // Calculate raw scores by summing weighted responses
    allQuestions.forEach((q) => {
      const response = userResponses[q.id];
      if (response !== undefined) {
        scores[q.leadershipStyle] += WEIGHT_MAP[response];
      }
    });

    const answeredRatio = answeredCount / totalQuestions;
const decisivenessRatio =
  answeredCount > 0 ? nonNeutralCount / answeredCount : 0;

let confidence: ConfidenceLevel = "low";

if (answeredRatio >= 0.7 && decisivenessRatio >= 0.6) {
  confidence = "high";
} else if (answeredRatio >= 0.4 && decisivenessRatio >= 0.4) {
  confidence = "medium";
}

    // Sort leadership styles by score (highest to lowest)
    const sorted = (Object.keys(scores) as LeadershipStyle[]).sort(
      (a, b) => scores[b] - scores[a]
    );

    const dominantStyle: LeadershipStyle = sorted[0];
    const secondaryStyle: LeadershipStyle = sorted[1];
    
    console.log("Leadership Scores:", scores);
    console.log("Dominant Style:", dominantStyle, "Score:", scores[dominantStyle]);
    console.log("Secondary Style:", secondaryStyle, "Score:", scores[secondaryStyle]);

 return {
  scores,
  dominantStyle,
  secondaryStyle,
  answeredCount,
  totalQuestions,
  confidence,
};

};



const handleResponseSelect = (value: number) => {
  setUserResponses((prev) => ({
    ...prev,
    [currentQuestion.id]: value,
  }));
};

const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex((i) => i + 1);
    } else {
      setIsTestCompleted(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex((i) => i - 1);
    }
  };

 const handleSubmit = async () => {
  const auth = getAuth();
  const user = auth.currentUser;

  if (!user) {
    alert("Please log in to save your test results.");
    return;
  }

  if (submitting.current) return;
  submitting.current = true;

  const results = calculateResults();

  try {
    await addDoc(collection(db, "leadershipTestResults"), {
      userId: user.uid, // ✅ NEVER null
      dominantStyle: results.dominantStyle,
      secondaryStyle: results.secondaryStyle,
      scores: results.scores,
      confidence: results.confidence,
      answeredQuestions: results.answeredCount,
      totalQuestions: results.totalQuestions,
      createdAt: serverTimestamp(),
    });

    console.log("✅ Test results saved");
  } catch (error) {
    console.error("❌ Firestore write FAILED:", error);
  }

  if (onTestComplete) {
    onTestComplete(results);
  }

  setShowResults(true);
};



  const handleRetry = () => {
    submitting.current = false;
    setUserResponses({});
    setCurrentQuestionIndex(0);
    setIsTestCompleted(false);
    setShowResults(false);
  };

if (showResults) {
  const results = calculateResults();
  return (
    <LeadershipResults
      testData={testData}
      scores={results.scores}
      dominantStyle={results.dominantStyle}
      secondaryStyle={results.secondaryStyle}
      confidence={results.confidence}
      onRetry={handleRetry}
      onBackToSelection={onBackToSelection}
    />
  );
}

const handleClearResponse = () => {
  setUserResponses((prev) => {
    const updated = { ...prev };
    delete updated[currentQuestion.id];
    return updated;
  });
};

  const selectedResponse = userResponses[currentQuestion.id];

  // Phones confirm in a bottom sheet; from md up the confirmation takes the question's place.
  const screen = {
    index: currentQuestionIndex,
    answered: allQuestions.map((q) => userResponses[q.id] !== undefined),
    section: currentQuestion.section,
    question: currentQuestion.question,
    options: LIKERT_OPTIONS.map(({ value, label }) => ({ value: String(value), label })),
    selected: selectedResponse === undefined ? undefined : String(selectedResponse),
    onSelect: (value: string) => handleResponseSelect(Number(value)),
    onClear: handleClearResponse,
    onPrevious: handlePrevious,
    onNext: handleNext,
    onJump: setCurrentQuestionIndex,
    onFinish: () => setIsTestCompleted(true),
    allowBlank: true,
    onExit: onBackToSelection,
    confirmOpen: isTestCompleted,
    onConfirmClose: () => setIsTestCompleted(false),
    onSubmit: handleSubmit,
  };

  return (
    <>
      <Navbar />
      <PhoneQuestionScreen {...screen} hint="Pick what fits you best" submitLabel="Submit" />
      <DesktopQuestionScreen
        {...screen}
        title={testData.title}
        hint="Select the option that best reflects your leadership approach"
        layout="scale"
        submitLabel="Submit Assessment"
      />
    </>
  );
};

export default LeadershipTestInterface;
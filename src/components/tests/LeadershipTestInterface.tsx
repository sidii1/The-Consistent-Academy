import { useRef, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import type { LeadershipTestData, LeadershipStyle } from "@/lib/tests/leadershipTestData";
import { readProfile, scoreLeadership, type LeadershipConfidence, type LeadershipScores } from "@/lib/tests/leadershipScoring";
import LeadershipResults from "./LeadershipResults";
import { DesktopQuestionScreen } from "./DesktopQuestionScreen";
import { PhoneQuestionScreen } from "./PhoneQuestionScreen";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { getAuth } from "firebase/auth";
import { db } from "@/lib/firebase";

interface LeadershipTestInterfaceProps {
  testData: LeadershipTestData;
  onBackToSelection?: () => void;
  onTestComplete?: (result: {
    scores: LeadershipScores;
    dominantStyle: LeadershipStyle;
    secondaryStyle: LeadershipStyle;
    confidence: LeadershipConfidence;
    /** Question id to the option picked, 1 (strongly disagree) to 5 (strongly agree). */
    answers: Record<number, number>;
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

  const [showUnansweredWarning, setShowUnansweredWarning] = useState(false);

  const allQuestions = testData.sections.flatMap((s) => s.questions);
  const currentQuestion = allQuestions[currentQuestionIndex];
  const totalQuestions = allQuestions.length;
  const firstBlank = allQuestions.findIndex((q) => userResponses[q.id] === undefined);
  const blankCount = allQuestions.filter((q) => userResponses[q.id] === undefined).length;

  const calculateResults = () => {
    const scores = scoreLeadership(allQuestions, userResponses);
    const { ranked, confidence } = readProfile(scores);
    return { scores, dominantStyle: ranked[0], secondaryStyle: ranked[1], confidence };
  };

  /** A blank would leave one style judged on fewer statements than the rest, so every question needs an answer. */
  const requireAllAnswers = () => {
    if (firstBlank === -1) return true;
    setShowUnansweredWarning(true);
    setIsTestCompleted(false);
    setCurrentQuestionIndex(firstBlank);
    return false;
  };

  const handleFinish = () => {
    if (requireAllAnswers()) setIsTestCompleted(true);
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
      handleFinish();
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

  if (!requireAllAnswers() || submitting.current) return;
  submitting.current = true;

  const results = calculateResults();

  try {
    await addDoc(collection(db, "leadershipTestResults"), {
      userId: user.uid, // ✅ NEVER null
      dominantStyle: results.dominantStyle,
      secondaryStyle: results.secondaryStyle,
      scores: results.scores,
      confidence: results.confidence,
      answeredQuestions: totalQuestions,
      totalQuestions,
      createdAt: serverTimestamp(),
    });

    console.log("✅ Test results saved");
  } catch (error) {
    console.error("❌ Firestore write FAILED:", error);
  }

  if (onTestComplete) {
    onTestComplete({ ...results, answers: userResponses });
  }

  setShowResults(true);
};



  const handleRetry = () => {
    submitting.current = false;
    setUserResponses({});
    setCurrentQuestionIndex(0);
    setIsTestCompleted(false);
    setShowResults(false);
    setShowUnansweredWarning(false);
  };

if (showResults) {
  return (
    <LeadershipResults
      testData={testData}
      scores={calculateResults().scores}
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
    onFinish: handleFinish,
    warning: showUnansweredWarning && blankCount > 0
      ? `${blankCount} question${blankCount === 1 ? "" : "s"} still to answer before you finish`
      : undefined,
    onDismissWarning: () => setShowUnansweredWarning(false),
    onExit: onBackToSelection,
    confirmOpen: isTestCompleted,
    onConfirmClose: () => setIsTestCompleted(false),
    onSubmit: handleSubmit,
  };

  return (
    <>
      <Navbar />
      <PhoneQuestionScreen {...screen} hint="Answer for what you do, not the ideal" submitLabel="Submit" />
      <DesktopQuestionScreen
        {...screen}
        title={testData.title}
        hint="Answer for what you actually do, not what sounds ideal"
        layout="scale"
        submitLabel="Submit Assessment"
      />
    </>
  );
};

export default LeadershipTestInterface;

import { useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import type { TestData } from "@/lib/tests/testData";
import TestResults from "./TestResults";
import { DesktopQuestionScreen } from "./DesktopQuestionScreen";
import { PhoneQuestionScreen } from "./PhoneQuestionScreen";

interface TestInterfaceProps {
  testData: TestData;
  onBackToSelection?: () => void;
  onTestComplete?: (result: {
    attempted: number;
    correct: number;
    wrong: number;
    /** The option letter picked for each question id. */
    answers: UserAnswers;
  }) => void;
}

interface UserAnswers {
  [questionId: number]: string;
}

const TestInterface = ({
  testData,
  onBackToSelection,
  onTestComplete,
}: TestInterfaceProps) => {

  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<UserAnswers>({});
  const [isTestCompleted, setIsTestCompleted] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [showUnansweredWarning, setShowUnansweredWarning] = useState(false);

  // Flatten all questions from all sections
  const allQuestions = testData.sections.flatMap((section) => section.questions);
  const currentQuestion = allQuestions[currentQuestionIndex];
  const totalQuestions = allQuestions.length;
  const answeredCount = Object.keys(userAnswers).length;
  const allAnswered = answeredCount === totalQuestions;

  const handleAnswerSelect = (answer: string) => {
    setUserAnswers({
      ...userAnswers,
      [currentQuestion.id]: answer,
    });
    // Clear warning once user starts answering
    if (showUnansweredWarning) setShowUnansweredWarning(false);
  };

  const calculateResults = () => {
    let correct = 0;
    allQuestions.forEach((question) => {
      const userAnswer = userAnswers[question.id];
      if (userAnswer && userAnswer === question.correctAnswer) {
        correct++;
      }
    });
    const attempted = Object.keys(userAnswers).length;
    const wrong = attempted - correct;
    return { attempted, correct, wrong };
  };

  const handleClearAnswer = () => {
    const newAnswers = { ...userAnswers };
    delete newAnswers[currentQuestion.id];
    setUserAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    } else {
      // Trying to finish — validate all answered
      if (!allAnswered) {
        setShowUnansweredWarning(true);
        // Jump to first unanswered question
        const firstUnanswered = allQuestions.findIndex((q) => !userAnswers[q.id]);
        if (firstUnanswered !== -1) setCurrentQuestionIndex(firstUnanswered);
        return;
      }
      setIsTestCompleted(true);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  // Called from the submit confirmation screen
  const handleSubmit = () => {
    if (!allAnswered) {
      setShowUnansweredWarning(true);
      setIsTestCompleted(false);
      const firstUnanswered = allQuestions.findIndex((q) => !userAnswers[q.id]);
      if (firstUnanswered !== -1) setCurrentQuestionIndex(firstUnanswered);
      return;
    }
    const results = calculateResults();
    onTestComplete?.({ ...results, answers: userAnswers });
    setShowResults(true);
  };

  // Triggered by sidebar / mobile "Submit Test" buttons
  const handleAttemptSubmit = () => {
    if (!allAnswered) {
      setShowUnansweredWarning(true);
      const firstUnanswered = allQuestions.findIndex((q) => !userAnswers[q.id]);
      if (firstUnanswered !== -1) setCurrentQuestionIndex(firstUnanswered);
      return;
    }
    setIsTestCompleted(true);
  };

  const handleRetry = () => {
    setUserAnswers({});
    setCurrentQuestionIndex(0);
    setIsTestCompleted(false);
    setShowResults(false);
    setShowUnansweredWarning(false);
  };

  const getOptionLetter = (index: number) => String.fromCharCode(97 + index);

  const getSectionDescription = (section: string): string => {
    const descriptions: { [key: string]: string } = {
      "Fill in the Blanks": "Choose the correct word",
      "Analogy": "Find the correct pair",
      "Grammar": "Identify correct sentence",
      "Synonyms": "Find words with similar meaning",
      "Comparison": "Use comparative/superlative forms",
      "Idioms": "Understand phrase meanings",
      "Vocabulary": "Match words to definitions",
    };
    return descriptions[section] || "";
  };

  // ── Results Screen ──
  if (showResults) {
    return (
      <TestResults
        testData={testData}
        userAnswers={userAnswers}
        allQuestions={allQuestions}
        onBackToSelection={onBackToSelection}
      />
    );
  }

  // ── Test Interface ──
  const selectedAnswer = userAnswers[currentQuestion.id];
  const unansweredCount = totalQuestions - answeredCount;

  // Phones confirm in a bottom sheet; from md up the confirmation takes the question's place.
  const screen = {
    index: currentQuestionIndex,
    answered: allQuestions.map((q) => userAnswers[q.id] !== undefined),
    section: currentQuestion.section,
    hint: currentQuestion.section && getSectionDescription(currentQuestion.section),
    question: currentQuestion.question,
    options: currentQuestion.options.map((label, i) => ({
      value: getOptionLetter(i),
      label,
      marker: getOptionLetter(i).toUpperCase(),
    })),
    selected: selectedAnswer,
    onSelect: handleAnswerSelect,
    onClear: handleClearAnswer,
    onPrevious: handlePrevious,
    onNext: handleNext,
    onJump: setCurrentQuestionIndex,
    onFinish: handleAttemptSubmit,
    warning: showUnansweredWarning
      ? `${unansweredCount} question${unansweredCount !== 1 ? "s" : ""} still to answer before you finish`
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
      <PhoneQuestionScreen {...screen} submitLabel="Submit test" />
      <DesktopQuestionScreen {...screen} title={testData.title} submitLabel="Submit Test" />
    </>
  );
};

export default TestInterface;
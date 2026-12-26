import { useState } from "react";
import type { TestData, Question } from "@/lib/tests/testData";
import { Navbar } from "@/components/layout/Navbar";
import { DesktopTestResults } from "./DesktopTestResults";
import { PhoneTestResults } from "./PhoneTestResults";

interface TestResultsProps {
  testData: TestData;
  userAnswers: { [questionId: number]: string };
  allQuestions: Question[];
  onBackToSelection?: () => void;
}

interface ScoreData {
  correct: number;
  total: number;
  percentage: number;
}

const TestResults = ({ 
  testData, 
  userAnswers, 
  allQuestions, 
  onBackToSelection 
}: TestResultsProps) => {
  const [showAIReview, setShowAIReview] = useState(false);

  const calculateScore = (): ScoreData => {
    let correct = 0;
    allQuestions.forEach((question) => {
      if (userAnswers[question.id] === question.correctAnswer) {
        correct++;
      }
    });
    return {
      correct,
      total: allQuestions.length,
      percentage: Math.round((correct / allQuestions.length) * 100),
    };
  };

  const getLevel = (percentage: number) => {
    if (percentage >= 85) return { label: "Advanced" };
    if (percentage >= 60) return { label: "Intermediate" };
    return { label: "Basic" };
  };

  /** Answered but wrong, grouped by section. */
  const getErrorsBySection = () => {
    const errorsBySection: { [key: string]: Question[] } = {};
    allQuestions
      .filter((q) => userAnswers[q.id] && userAnswers[q.id] !== q.correctAnswer)
      .forEach((q) => {
        const section = q.section || "General";
        if (!errorsBySection[section]) errorsBySection[section] = [];
        errorsBySection[section].push(q);
      });
    return errorsBySection;
  };

  const score = calculateScore();

  const view = {
    testData,
    userAnswers,
    allQuestions,
    score,
    level: getLevel(score.percentage).label,
    errorsBySection: getErrorsBySection(),
    showReview: showAIReview,
    onShowReview: setShowAIReview,
    onBackToSelection,
  };

  return (
    <>
      <Navbar />
      <PhoneTestResults {...view} />
      <DesktopTestResults {...view} />
    </>
  );
};

export default TestResults;
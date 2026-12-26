import type { Question } from "@/lib/tests/testData";

/** Wording of the grammar-test review, shared by the phone and desktop result screens. */

/** "12 December 2026" */
export const formatDay = (date: Date) =>
  date.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });

export const optionText = (question: Question, letter: string) => question.options[letter.charCodeAt(0) - 97];

export const sectionPriority = (count: number) => (count >= 3 ? "High" : count >= 2 ? "Medium" : "Low");

export const overallFeedback = (percentage: number, weakSections: number, mistakes: number) => (
  <>
    {percentage >= 80 && (
      <>Outstanding work! You've demonstrated <strong className="text-neo-accent-deep">excellent mastery</strong> of grammar concepts with a {percentage}% score. Your strong performance across {weakSections > 0 ? "most" : "all"} sections shows solid understanding. {mistakes > 0 ? "Let's refine those few areas that need attention." : "Keep up this exceptional level!"}</>
    )}
    {percentage >= 60 && percentage < 80 && (
      <>Good effort! You've scored {percentage}%, showing <strong className="text-neo-accent-deep">solid foundational knowledge</strong>. There are {mistakes} areas where focused practice will boost your confidence. You're on the right track—let's identify specific patterns to improve.</>
    )}
    {percentage >= 40 && percentage < 60 && (
      <>You're building your skills with a {percentage}% score. I've identified <strong className="text-neo-accent-deep">{mistakes} key learning opportunities</strong> that will significantly improve your grammar proficiency. With targeted practice on these concepts, you'll see rapid improvement.</>
    )}
    {percentage < 40 && (
      <>Thank you for completing this test! With {percentage}%, there's substantial room for growth. I've prepared a <strong className="text-neo-accent-deep">personalized learning roadmap</strong> focusing on {weakSections} core areas. Consistent practice with these fundamentals will build a strong foundation.</>
    )}
  </>
);

export const sectionAdvice = (section: string, count: number) =>
  section === "Fill in the Blanks" || section === "Grammar" ? (
    <>Found {count} mistake{count > 1 ? "s" : ""} in grammar rules. Focus on <strong>verb tenses, subject-verb agreement, and proper word usage</strong>.</>
  ) : section === "Analogy" ? (
    <>Identified {count} analogy error{count > 1 ? "s" : ""}. Work on <strong>understanding relationships between concepts</strong> and pattern recognition.</>
  ) : section === "Synonyms" || section === "Vocabulary" ? (
    <>Detected {count} vocabulary gap{count > 1 ? "s" : ""}. Expand your <strong>word bank and context understanding</strong>.</>
  ) : section === "Comparison" ? (
    <>Found {count} error{count > 1 ? "s" : ""} in comparative forms. Review <strong>positive, comparative, and superlative degrees</strong>.</>
  ) : section === "Idioms" ? (
    <>Missed {count} idiom{count > 1 ? "s" : ""}. Idioms require <strong>contextual learning and regular exposure</strong>.</>
  ) : (
    <>Found {count} area{count > 1 ? "s" : ""} needing attention. Review the fundamental concepts and practice with varied examples.</>
  );

export const answerExplanation = (question: Question) => {
  const correct = optionText(question, question.correctAnswer);
  return question.section === "Grammar" || question.section === "Fill in the Blanks" ? (
    <>This tests your understanding of proper grammar structure. The correct answer "{correct}" follows the grammatical rule, while your choice may have violated tense agreement, subject-verb consistency, or proper word form.</>
  ) : question.section === "Analogy" ? (
    <>Analogies test relationship patterns. The correct answer maintains the same relationship type as the given pair. Consider the nature of the connection: Is it function, category, hierarchy, or characteristic?</>
  ) : question.section === "Synonyms" || question.section === "Vocabulary" ? (
    <>This evaluates vocabulary knowledge. "{correct}" is the word closest in meaning. Context clues in the original word can help you identify similar meanings.</>
  ) : question.section === "Comparison" ? (
    <>Comparative and superlative forms have specific rules. Remember: comparative for two items (add -er or use 'more'), superlative for three or more (add -est or use 'most').</>
  ) : question.section === "Idioms" ? (
    <>Idioms have figurative meanings that differ from literal interpretations. "{correct}" represents the true meaning of this phrase in common usage.</>
  ) : (
    <>The correct answer is "{correct}" based on the grammatical principle being tested. Review this concept to strengthen your understanding.</>
  );
};

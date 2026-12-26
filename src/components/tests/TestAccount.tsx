import { useCallback, useEffect, useState, type ReactNode } from "react";
import type { User } from "firebase/auth";
import { ArrowDown, ArrowLeft, ArrowUp, ChevronDown } from "lucide-react";
import { Navbar } from "@/components/layout/Navbar";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import {
  ensureProfile, getAttempts, isGrammar, topicScores,
  type GrammarAttempt, type LeadershipAttempt, type TestAttempt, type TestProfile,
} from "@/lib/testAccount";
import { leadershipStyleDescriptions, leadershipTestData } from "@/lib/tests/leadershipTestData";
import { readProfile } from "@/lib/tests/leadershipScoring";
import { adultsTestData, kidsTestData } from "@/lib/tests/testData";
import { cn } from "@/lib/utils";
import { AccountProfile } from "./AccountProfile";
import LeadershipResults from "./LeadershipResults";
import { ScoreChart } from "./ScoreChart";
import TestResults from "./TestResults";
import type { TestKey } from "./TestSelection";
import { optionText } from "./testFeedback";

interface TestAccountProps {
  user: User;
  /** The attempt whose full results are open, from the URL. */
  attemptId: string | null;
  /** Null goes back to the overview. */
  onOpenAttempt: (id: string | null) => void;
  onBack: () => void;
  onStart: (test: TestKey) => void;
  onSignOut: () => void;
}

type TestType = TestAttempt["testType"];

const TESTS: Record<TestType, { key: TestKey; short: string; title: string }> = {
  "Adults Grammar": { key: "adults", short: "Adults", title: "Adults grammar test" },
  "Kids Grammar": { key: "kids", short: "Kids", title: "Kids grammar test" },
  Leadership: { key: "leadership", short: "Leadership", title: "Leadership style" },
};

/** Attempts and wrong answers listed before the rest is asked for. */
const PREVIEW = 5;
const WRONG_PREVIEW = 4;

const focusRing = "focus-visible:outline-none focus-visible:shadow-neo-focus";
const card = "rounded-xl p-5 neo-surface max-md:p-4";
const heading = "text-lg font-bold leading-snug text-tone-ink";
const link = cn("min-h-11 rounded-neo-inner px-1 text-sm font-semibold text-primary-dark underline-offset-4 hover:underline", focusRing);
/** Every other row is pressed into the card from md up; phones use thin dividers. */
const rows = "max-md:divide-y max-md:divide-neo-fg/10";
const row = "py-2.5 md:rounded-neo-btn md:px-4 md:odd:shadow-neo-inset-sm";

const formatWhen = (date: Date | null) =>
  date
    ? date.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })
    : "Date not recorded";
const formatDay = (date: Date | null) => date?.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) ?? "";

/** Difference between two percentages, in percentage points. */
const Change = ({ points, suffix }: { points: number; suffix?: string }) => {
  if (points === 0) return <span className="text-neo-muted">No change{suffix}</span>;
  const Icon = points > 0 ? ArrowUp : ArrowDown;
  return (
    <span className={cn("whitespace-nowrap font-semibold", points > 0 ? "text-neo-success-deep" : "text-red-700")}>
      <Icon className="-mt-0.5 mr-0.5 inline h-3.5 w-3.5" aria-hidden="true" />
      <span className="sr-only">{points > 0 ? "Up" : "Down"} </span>
      {Math.abs(points)} pts{suffix}
    </span>
  );
};

const Stat = ({ label, children }: { label: string; children: ReactNode }) => (
  <div>
    <dt className="text-[0.8125rem] text-neo-muted">{label}</dt>
    <dd className="text-xl font-bold leading-tight text-neo-fg">{children}</dd>
  </div>
);

/** The list of attempts, newest first, shortened until the rest is asked for. */
const AttemptList = ({ count, children }: { count: number; children: ReactNode[] }) => {
  const [all, setAll] = useState(false);
  return (
    <section className={cn(card, "md:p-3")}>
      <h2 className={cn(heading, "md:px-4 md:pt-2")}>Your attempts</h2>
      <ol className={cn("mt-1.5", rows)}>{all ? children : children.slice(0, PREVIEW)}</ol>
      {!all && count > PREVIEW && (
        <button type="button" onClick={() => setAll(true)} className={cn(link, "flex w-full items-center justify-center gap-1.5")}>
          Show all {count}
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </section>
  );
};

const GrammarHistory = ({
  attempts,
  onOpen,
  onStart,
}: {
  /** Newest first, never empty. */
  attempts: GrammarAttempt[];
  onOpen: (id: string) => void;
  onStart: () => void;
}) => {
  const latest = attempts[0];
  const first = attempts[attempts.length - 1];
  const best = Math.max(...attempts.map((a) => a.percentage));

  const topics = topicScores(latest);
  const previous = attempts.slice(1).find((a) => a.review);
  const before = new Map(previous ? topicScores(previous).map((t) => [t.topic, t.percentage]) : []);

  const review = latest.review;
  const wrong = review?.questions.filter((q) => review.answers[q.id] !== q.correctAnswer) ?? [];

  const list = (
    <AttemptList count={attempts.length}>
      {attempts.map((a, i) => {
        const prior = attempts[i + 1];
        return (
          <li key={a.id} className={cn(row, "grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4")}>
            <div>
              <p className="text-[0.9375rem] font-medium">{formatWhen(a.date)}</p>
              {!a.review && <p className="text-sm text-neo-muted">Answers weren't saved for this attempt</p>}
            </div>
            <p className="text-right text-sm">
              <span className="text-base font-bold tabular-nums">{a.percentage}%</span>{" "}
              <span className="whitespace-nowrap text-neo-muted">{a.score} of {a.total}</span>
            </p>
            <div className="col-span-2 flex items-center justify-between gap-4 text-sm">
              {prior ? <Change points={a.percentage - prior.percentage} suffix=" vs the one before" /> : <span className="text-neo-muted">First attempt</span>}
              {a.review && (
                <button type="button" onClick={() => onOpen(a.id)} aria-label={`See answers from ${formatWhen(a.date)}`} className={link}>
                  See answers
                </button>
              )}
            </div>
          </li>
        );
      })}
    </AttemptList>
  );

  return (
    <div className="space-y-5">
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className={heading}>{TESTS[latest.testType].title}</h2>
          <NeumorphicButton size="sm" onClick={onStart}>Take it again</NeumorphicButton>
        </div>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 rounded-neo-btn px-4 py-3 neo-inset-sm sm:grid-cols-4">
          <Stat label="Latest score"><span className="text-primary-dark">{latest.percentage}%</span></Stat>
          <Stat label="Best score">{best}%</Stat>
          <Stat label="Tests taken">{attempts.length}</Stat>
          <Stat label="Since your first test">
            {attempts.length > 1 ? <span className="text-base"><Change points={latest.percentage - first.percentage} /></span> : <span className="text-base font-medium text-neo-muted">First test</span>}
          </Stat>
        </dl>
        {attempts.length > 1 ? (
          <>
            <h3 className="mt-4 text-[0.9375rem] font-semibold text-tone-ink">Score on each attempt</h3>
            <div className="mt-1">
              <ScoreChart
                label={`${TESTS[latest.testType].title} scores`}
                points={[...attempts].reverse().map((a) => ({
                  id: a.id,
                  percentage: a.percentage,
                  when: formatWhen(a.date),
                  shortDate: formatDay(a.date),
                }))}
              />
            </div>
          </>
        ) : (
          <p className="mt-3 text-sm text-neo-muted">Take this test again and your progress will show here as a chart.</p>
        )}
      </section>

      {review ? (
        // Two columns from lg up; below that the wrong answers come between the topics and the attempts.
        <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
          <div className="max-lg:contents lg:space-y-5">
            <section className={card}>
              <h2 className={heading}>Topics, last test</h2>
              {previous && <p className="text-sm text-neo-muted">Compared with {formatDay(previous.date) || "the test before"}</p>}
              <ul className="mt-3 space-y-3">
                {topics.map(({ topic, correct, total, percentage }) => {
                  const was = before.get(topic);
                  return (
                    <li key={topic} className="text-sm">
                      <div className="flex items-baseline justify-between gap-3">
                        <span className="font-semibold">{topic}</span>
                        <span className="flex items-baseline gap-3">
                          {was !== undefined && <Change points={percentage - was} />}
                          <span className="tabular-nums text-neo-muted">{correct} of {total}</span>
                        </span>
                      </div>
                      <span aria-hidden="true" className="mt-1.5 block h-2.5 overflow-hidden rounded-full neo-inset-sm">
                        <span className="block h-full rounded-full bg-primary-dark" style={{ width: `${percentage}%` }} />
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>
            <div className="max-lg:order-last">{list}</div>
          </div>

          <section className={card}>
            <h2 className={heading}>What you got wrong last time</h2>
            <p className="text-sm text-neo-muted">
              {wrong.length === 0
                ? `Nothing. All ${latest.total} answers were right.`
                : `${latest.score} right, ${wrong.length} wrong`}
            </p>
            {wrong.length > 0 && (
              <ol className="mt-1.5 divide-y divide-neo-fg/10">
                {wrong.slice(0, WRONG_PREVIEW).map((q) => {
                  const answer = review.answers[q.id];
                  return (
                    <li key={q.id} className="py-2.5 text-sm leading-snug [overflow-wrap:anywhere]">
                      <p className="font-medium">{q.question}</p>
                      <p className="mt-1 text-red-700">Your answer: {answer ? optionText(q, answer) : "not answered"}</p>
                      <p className="font-semibold text-neo-success-deep">Correct answer: {optionText(q, q.correctAnswer)}</p>
                    </li>
                  );
                })}
              </ol>
            )}
            <button type="button" onClick={() => onOpen(latest.id)} className={cn(link, "-ml-1 mt-1")}>
              {wrong.length > WRONG_PREVIEW ? `See all ${wrong.length} and what you got right` : "See every answer"}
            </button>
          </section>
        </div>
      ) : (
        <>
          <p className={cn(card, "text-[0.9375rem] text-neo-muted")}>
            Answers weren't saved for your last test. From your next one on, you'll see your topics and wrong answers here.
          </p>
          {list}
        </>
      )}
    </div>
  );
};

const LeadershipHistory = ({
  attempts,
  onOpen,
  onStart,
}: {
  /** Newest first, never empty. */
  attempts: LeadershipAttempt[];
  onOpen: (id: string) => void;
  onStart: () => void;
}) => {
  const styleName = (style: LeadershipAttempt["dominantStyle"]) => leadershipStyleDescriptions[style]?.name ?? style;
  /** The secondary style is left out when there is no main style, or when it shares first place. */
  const styles = (a: LeadershipAttempt) => {
    if (!a.current) return { main: styleName(a.dominantStyle), secondary: styleName(a.secondaryStyle) };
    const { main, name } = readProfile(a.scores);
    return { main: name, secondary: main.length === 1 ? styleName(a.secondaryStyle) : undefined };
  };
  const [latest, previous] = attempts;
  const now = styles(latest);
  const before = previous && styles(previous);

  return (
    <div className="space-y-5">
      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <h2 className={heading}>{TESTS.Leadership.title}</h2>
          <NeumorphicButton size="sm" onClick={onStart}>Take it again</NeumorphicButton>
        </div>
        <dl className="mt-3 grid gap-x-4 gap-y-2.5 rounded-neo-btn px-4 py-3 neo-inset-sm sm:grid-cols-3">
          <Stat label="Your style"><span className="text-primary-dark">{now.main}</span></Stat>
          <Stat label="Secondary style">{now.secondary ?? "None"}</Stat>
          <Stat label="Tests taken">{attempts.length}</Stat>
        </dl>
        {before && (
          <p className="mt-3 text-[0.9375rem]">
            {previous.current !== latest.current
              ? "Your last test used our earlier scoring, so the two results can't be compared."
              : before.main === now.main
                ? "Your main style is the same as last time."
                : `Your main style changed from ${before.main} to ${now.main}.`}
          </p>
        )}
      </section>

      <AttemptList count={attempts.length}>
        {attempts.map((a, i) => {
          const prior = attempts[i + 1];
          const { main, secondary } = styles(a);
          return (
            <li key={a.id} className={cn(row, "flex items-center justify-between gap-4")}>
              <div className="min-w-0">
                <p className="text-[0.9375rem] font-semibold">{main}</p>
                {secondary && <p className="text-sm text-neo-muted">Secondary: {secondary}</p>}
                <p className="text-sm text-neo-muted">
                  {formatWhen(a.date)}
                  {prior && prior.current === a.current && styles(prior).main !== main && ", main style changed"}
                </p>
              </div>
              <button type="button" onClick={() => onOpen(a.id)} aria-label={`See results from ${formatWhen(a.date)}`} className={cn(link, "shrink-0")}>
                See results
              </button>
            </li>
          );
        })}
      </AttemptList>
    </div>
  );
};

/** Same outline as the loaded page, so nothing jumps when the data arrives. */
const Placeholder = () => (
  <div role="status" className="space-y-5">
    <span className="sr-only">Loading your results</span>
    <div className="h-[21rem] rounded-xl neo-surface" />
    <div className="h-48 rounded-xl neo-surface" />
  </div>
);

/** The signed-in user's account: their details, how each test has gone over time, and past answers. */
export const TestAccount = ({ user, attemptId, onOpenAttempt, onBack, onStart, onSignOut }: TestAccountProps) => {
  const [data, setData] = useState<{ profile: TestProfile; attempts: TestAttempt[] } | null>(null);
  const [failed, setFailed] = useState(false);
  const [picked, setPicked] = useState<TestType | null>(null);

  const load = useCallback(() => {
    let cancelled = false;
    setFailed(false);
    setData(null);
    Promise.all([ensureProfile(user), getAttempts(user.uid)]).then(
      ([profile, attempts]) => {
        if (!cancelled) setData({ profile, attempts });
      },
      (err) => {
        console.error("Failed to load the account:", err);
        if (!cancelled) setFailed(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(load, [load]);

  const attempts = data?.attempts ?? [];
  const open = attemptId ? attempts.find((a) => a.id === attemptId) : undefined;

  if (open && (!isGrammar(open) || open.review)) {
    const back = () => onOpenAttempt(null);
    return (
      <div className="min-h-screen bg-neo-base px-4 pt-[6.5rem] max-md:min-h-0 max-md:p-0">
        {isGrammar(open) ? (
          <TestResults
            key={open.id}
            past={{ date: open.date }}
            testData={open.testType === "Kids Grammar" ? kidsTestData : adultsTestData}
            userAnswers={open.review!.answers}
            allQuestions={open.review!.questions}
            onBackToSelection={back}
          />
        ) : (
          <LeadershipResults
            key={open.id}
            past={{ date: open.date }}
            testData={leadershipTestData}
            scores={open.scores}
            earlierScoring={open.current ? undefined : { dominantStyle: open.dominantStyle, secondaryStyle: open.secondaryStyle }}
            onRetry={() => onStart("leadership")}
            onBackToSelection={back}
          />
        )}
      </div>
    );
  }

  const types = (Object.keys(TESTS) as TestType[]).filter((t) => attempts.some((a) => a.testType === t));
  const type = picked && types.includes(picked) ? picked : attempts[0]?.testType;
  const grammar = attempts.filter(isGrammar).filter((a) => a.testType === type);
  const leadership = attempts.filter((a): a is LeadershipAttempt => !isGrammar(a));

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-neo-base px-4 pb-8 pt-[6.5rem] max-md:px-5 max-md:pb-24 max-md:pt-16">
        <div className="mx-auto max-w-[64rem] text-neo-fg">
          <button type="button" onClick={onBack} className={cn(link, "-ml-1 flex items-center gap-1.5 md:min-h-10")}>
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All tests
          </button>
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <h1 className="text-[1.75rem] font-bold leading-tight tracking-tight text-tone-ink max-md:text-[1.625rem]">My account</h1>
            {types.length > 1 && (
              <div role="group" aria-label="Choose a test" className="flex gap-1 rounded-neo-btn p-1 neo-inset-sm max-md:w-full">
                {types.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={type === t}
                    onClick={() => setPicked(t)}
                    className={cn(
                      "min-h-11 rounded-neo-inner px-5 text-sm font-semibold max-md:flex-1 max-md:px-2 md:min-h-10",
                      type === t ? "bg-neo-base text-primary-dark shadow-neo-flat-xs" : "text-neo-muted hover:text-neo-fg",
                      focusRing,
                    )}
                  >
                    {TESTS[t].short}
                  </button>
                ))}
              </div>
            )}
          </div>

          {data && attemptId && (
            <p role="status" className="mt-3 rounded-neo-btn px-4 py-3 text-[0.9375rem] neo-inset-sm">
              {open ? "Answers weren't saved for that attempt." : "We couldn't find that attempt in your account."} Your other results are below.
            </p>
          )}

          <div className="mt-4 grid gap-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:items-start lg:gap-6">
            {/* Below lg the results come first and the details last. */}
            {!failed && <div className="max-lg:order-last lg:sticky lg:top-[6.5rem]">
              {data ? (
                <AccountProfile
                  user={user}
                  profile={data.profile}
                  onSaved={(profile) => setData((d) => d && { ...d, profile })}
                  onSignOut={onSignOut}
                />
              ) : (
                <div aria-hidden="true" className="h-[14.5rem] rounded-xl neo-surface" />
              )}
            </div>}

            {failed ? (
              <section role="alert" className={cn(card, "lg:col-span-2")}>
                <h2 className={heading}>Your results couldn't be loaded</h2>
                <p className="mt-1 text-[0.9375rem] text-neo-muted">Check your connection and try again. Nothing has been lost.</p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <NeumorphicButton onClick={() => void load()} className="px-7 text-[0.9375rem]">Try again</NeumorphicButton>
                  <button type="button" onClick={onSignOut} className={link}>Sign out</button>
                </div>
              </section>
            ) : !data ? (
              <Placeholder />
            ) : attempts.length === 0 ? (
              <section className={card}>
                <h2 className={heading}>No tests yet</h2>
                <p className="mt-1 text-[0.9375rem] text-neo-muted">Finish a test and your score, answers and progress will be kept here.</p>
                <NeumorphicButton onClick={onBack} className="mt-4 px-7 text-[0.9375rem]">Choose a test</NeumorphicButton>
              </section>
            ) : type === "Leadership" ? (
              <LeadershipHistory attempts={leadership} onOpen={onOpenAttempt} onStart={() => onStart("leadership")} />
            ) : (
              <GrammarHistory key={type} attempts={grammar} onOpen={onOpenAttempt} onStart={() => type && onStart(TESTS[type].key)} />
            )}
          </div>
        </div>
      </main>
    </>
  );
};

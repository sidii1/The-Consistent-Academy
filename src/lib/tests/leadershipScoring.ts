import { leadershipStyleDescriptions, type LeadershipQuestion, type LeadershipStyle } from "./leadershipTestData";

/**
 * How answers become a leadership style.
 *
 * A style's score is the average agreement (1 to 5) with its own statements, put on a 0 to 100 scale:
 * 0 is "strongly disagree" with all of them, 50 is neutral, 100 is "strongly agree" with all of them.
 * With six statements per style, moving one answer by one option moves a score by about 4 points.
 */

/**
 * Saved with each result. Results without it (before 26 December 2026) hold sums on a scale that
 * differed per style, so the two kinds can't be compared.
 */
export const SCORING_VERSION = 2;

export type LeadershipScores = Record<LeadershipStyle, number>;
export type LeadershipConfidence = "low" | "medium" | "high";

const STYLES = Object.keys(leadershipStyleDescriptions) as LeadershipStyle[];

/** Largest gap, in rounded points, that one answer moved by one option can make. */
const ONE_ANSWER = 5;
/** Highest and lowest style closer than this (three such moves): the answers don't tell styles apart. */
const FLAT_RANGE = 13;
const NEUTRAL = 50;

export function scoreLeadership(questions: LeadershipQuestion[], answers: Record<number, number>): LeadershipScores {
  return Object.fromEntries(
    STYLES.map((style) => {
      const given = questions.filter((q) => q.leadershipStyle === style).map((q) => answers[q.id]);
      const mean = given.reduce((sum, value) => sum + value, 0) / given.length;
      return [style, Math.round(((mean - 1) / 4) * 100)];
    }),
  ) as LeadershipScores;
}

/** Highest first. Equal scores keep one fixed order, so a reopened result reads the same as a new one. */
export const rankStyles = (scores: LeadershipScores) => [...STYLES].sort((a, b) => scores[b] - scores[a]);

/** "A", "A and B", "A, B and C" */
export const joinWithAnd = (items: string[]) =>
  items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

export interface LeadershipProfile {
  ranked: LeadershipStyle[];
  /** The style or styles with the top score. Empty when the answers point to none. */
  main: LeadershipStyle[];
  /** Who the person is as a leader, for headings and lists. */
  name: string;
  confidence: LeadershipConfidence;
}

export function readProfile(scores: LeadershipScores): LeadershipProfile {
  const ranked = rankStyles(scores);
  const top = scores[ranked[0]];
  const tied = ranked.filter((style) => scores[style] === top);
  const range = top - scores[ranked[ranked.length - 1]];

  if (range <= FLAT_RANGE || top <= NEUTRAL || tied.length > 3) {
    return { ranked, main: [], name: "No single dominant style", confidence: "low" };
  }

  return {
    ranked,
    main: tied,
    name: `${joinWithAnd(tied.map((style) => leadershipStyleDescriptions[style].name.replace(/ Leader$/, "")))} Leader`,
    confidence: top - scores[ranked[1]] > ONE_ANSWER ? "high" : "medium",
  };
}

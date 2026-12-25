import type { Person } from "@/components/mobile/PersonCard";
import type { AboutSection } from "./ProfileAbout";

/**
 * Shared data shape for the Board of Visionaries and the Experiential Learning
 * Experts. The bio is stored as short titled paragraphs (`about`); `facts` and
 * `interests` repeat its key points for skimming, so only list what the bio says.
 * Experts can also have a focus area in `role`.
 */
export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  about: AboutSection[];
  facts?: string[];
  interests?: string[];
  photo: string;
  linkedin?: string | null;
  expertiseLink?: string | null;
  expertise?: string;
  role?: string;
  isSample?: boolean;
}

/** Maps a team member onto the generic profile card / sheet / dialog shape. */
export const toPerson = (m: TeamMember): Person => ({
  name: m.name,
  role: m.designation,
  photo: m.photo,
  bio: m.about.map((s) => s.text).join(" "),
  about: m.about,
  facts: m.facts,
  interests: m.interests,
  expertise: m.expertise ?? m.role,
  linkedin: m.linkedin,
});

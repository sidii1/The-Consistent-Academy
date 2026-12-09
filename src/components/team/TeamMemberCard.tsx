import type { Person } from "@/components/mobile/PersonCard";

/**
 * Shared data shape for the Board of Visionaries and the Experiential Learning
 * Experts. Visionaries use `bio`; experts use `description` plus an optional
 * focus area in `role`.
 */
export interface TeamMember {
  id: string;
  name: string;
  designation: string;
  bio?: string;
  description?: string;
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
  bio: m.bio ?? m.description,
  expertise: m.expertise ?? m.role,
  linkedin: m.linkedin,
});

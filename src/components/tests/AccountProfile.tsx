import { useId, useState, type FormEvent } from "react";
import { sendPasswordResetEmail, type User } from "firebase/auth";
import { toast } from "sonner";
import { CompanyField } from "@/components/auth/CompanyField";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { auth } from "@/lib/firebase";
import { updateProfileDetails, type TestProfile } from "@/lib/testAccount";

const field =
  "mt-1 min-h-11 w-full rounded-neo-btn bg-neo-base px-4 py-2 text-base text-neo-fg outline-none neo-inset placeholder:text-neo-placeholder focus-visible:shadow-neo-focus";
const textButton =
  "min-h-11 rounded-neo-inner px-1 text-sm font-semibold text-primary-dark underline-offset-4 hover:underline focus-visible:shadow-neo-focus focus-visible:outline-none disabled:opacity-60";

interface AccountProfileProps {
  user: User;
  profile: TestProfile;
  onSaved: (profile: TestProfile) => void;
  onSignOut: () => void;
}

/** Name, company and email of the signed-in user, with editing, password reset and sign out. */
export const AccountProfile = ({ user, profile, onSaved, onSignOut }: AccountProfileProps) => {
  const id = useId();
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [sending, setSending] = useState(false);
  const email = user.email ?? profile.email;
  /** Google accounts have none until they set one. */
  const hasPassword = user.providerData.some((p) => p.providerId === "password");

  const startEditing = () => {
    setName(profile.name);
    setCompany(profile.company);
    setError("");
    setEditing(true);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    if (!name.trim()) {
      setError("Please enter your name");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const details = await updateProfileDetails(user.uid, { name, company });
      onSaved({ ...profile, ...details });
      setEditing(false);
      toast.success("Your details are saved");
    } catch (err) {
      console.error("Failed to save profile:", err);
      setError("Your details couldn't be saved. Check your connection and try again.");
    } finally {
      setSaving(false);
    }
  };

  const sendReset = async () => {
    setSending(true);
    try {
      await sendPasswordResetEmail(auth, email);
      toast.success(`We sent a link to ${email}. Open it to set a new password.`);
    } catch (err) {
      console.error("Failed to send password reset:", err);
      toast.error("The password email couldn't be sent. Please try again in a few minutes.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section aria-label="Your details" className="rounded-xl p-5 neo-surface max-md:p-4">
      {editing ? (
        <form onSubmit={save} noValidate aria-busy={saving || undefined}>
          <h2 className="text-lg font-bold text-tone-ink">Edit your details</h2>
          <label htmlFor={`${id}-name`} className="mt-3 block text-sm font-semibold">Full name</label>
          <input
            id={`${id}-name`}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            className={field}
          />
          <label htmlFor={`${id}-company`} className="mt-3 block text-sm font-semibold">Company / organisation</label>
          <CompanyField id={`${id}-company`} value={company} onChange={setCompany} className={field} />
          {error && <p id={`${id}-error`} role="alert" className="mt-2.5 text-sm font-medium text-red-700">{error}</p>}
          <div className="mt-4 flex items-center gap-4">
            <NeumorphicButton type="submit" disabled={saving} className="px-7 text-[0.9375rem]">
              {saving ? "Saving..." : "Save"}
            </NeumorphicButton>
            <button type="button" onClick={() => setEditing(false)} disabled={saving} className={textButton}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <h2 className="text-lg font-bold leading-snug text-tone-ink [overflow-wrap:anywhere]">{profile.name || "Add your name"}</h2>
          {profile.company && <p className="text-[0.9375rem] font-medium text-tone-who [overflow-wrap:anywhere]">{profile.company}</p>}
          <p className="mt-0.5 text-sm text-neo-muted [overflow-wrap:anywhere]">{email}</p>
          <div className="-ml-1 mt-2 flex flex-wrap gap-x-5 lg:flex-col lg:items-start">
            <button type="button" onClick={startEditing} className={textButton}>Edit details</button>
            {email && (
              <button type="button" onClick={sendReset} disabled={sending} className={textButton}>
                {sending ? "Sending..." : hasPassword ? "Change password" : "Set a password"}
              </button>
            )}
            <button type="button" onClick={onSignOut} className={textButton}>Sign out</button>
          </div>
        </>
      )}
    </section>
  );
};

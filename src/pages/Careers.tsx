import { Fragment, useState } from "react";
import { ArrowRight, Mail, User, Briefcase, Phone, FileText, ChevronDown } from "lucide-react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { SectionWrapper } from "@/components/ui/section-wrapper";
import { NeumorphicButton } from "@/components/ui/neumorphic-button";
import { NeumorphicCard } from "@/components/ui/neumorphic-card";
import { AnimatedHeading, AnimatedText } from "@/components/ui/animated-text";
import { SEO } from "@/components/SEO";
import { routeSeo } from "@/seo/routes";
import { cn } from "@/lib/utils";

/* ---------------- TYPES ---------------- */

type CareerFormData = {
  name: string;
  email: string;
  contact: string;
  role: string;
  experience: string;
  resumeLink: string;
  message: string;
};

type RoleDetails = {
  title: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
};

/* ---------------- DATA ---------------- */

const roleDetails: RoleDetails[] = [
  {
    title: "IELTS Trainer",
    description: "Help students achieve their desired IELTS band scores through comprehensive training in all four modules.",
    responsibilities: [
      "Conduct IELTS preparation sessions for Listening, Reading, Writing, and Speaking",
      "Provide personalized feedback and improvement strategies",
      "Design and evaluate practice tests"
    ],
    requirements: [
      "IELTS Band 8+ or equivalent certification",
      "2+ years of teaching experience",
      "Strong communication skills"
    ]
  },
  {
    title: "Spoken English Mentor",
    description: "Guide students to improve their conversational English skills and build confidence in communication.",
    responsibilities: [
      "Facilitate interactive speaking sessions",
      "Focus on pronunciation, fluency, and vocabulary building",
      "Create engaging conversational activities"
    ],
    requirements: [
      "Excellent English proficiency",
      "Experience in teaching spoken English",
      "Patient and encouraging teaching style"
    ]
  },
  {
    title: "Experiential Learning Expert (ELE)",
    description: "Design and deliver transformative experiential learning programmes that connect real-world challenges to classroom concepts, fostering leadership, creativity, and collaborative skills in learners.",
    responsibilities: [
      "Design and facilitate immersive, hands-on learning experiences",
      "Develop project-based learning frameworks and activities",
      "Mentor learners through reflection, feedback, and guided practice",
      "Collaborate with trainers to integrate experiential elements into the curriculum",
      "Track participant progress and adapt programmes based on outcomes"
    ],
    requirements: [
      "Background in education, psychology, or a related field",
      "Experience in facilitation, training, or experiential learning",
      "Strong interpersonal and communication skills",
      "Passion for innovative, learner-centred education",
      "Certifications in facilitation or coaching are an advantage"
    ]
  },
  {
    title: "Writing Skills Coach",
    description: "Empower students to express themselves effectively through enhanced writing abilities.",
    responsibilities: [
      "Teach essay writing, letter writing, and creative writing",
      "Review and provide detailed feedback on written work",
      "Develop writing curriculum and exercises"
    ],
    requirements: [
      "Strong writing and editing skills",
      "Experience in teaching writing",
      "Attention to detail"
    ]
  },
  {
    title: "Corporate Communication Trainer",
    description: "Train professionals in effective workplace communication, presentations, and business English.",
    responsibilities: [
      "Conduct corporate training sessions",
      "Focus on email writing, presentations, and meetings",
      "Customize training based on corporate needs"
    ],
    requirements: [
      "Corporate training experience",
      "Understanding of business communication",
      "Professional demeanor"
    ]
  }
];

/* DESIGN.md "Text fields" recipe: carved-in well, accent ring on focus. */
const fieldClass =
  "w-full min-h-11 px-4 py-3 rounded-neo-btn bg-neo-base neo-inset text-neo-fg placeholder:text-neo-placeholder outline-none focus-visible:shadow-neo-focus transition-shadow duration-200";
const labelClass = "block text-sm font-semibold text-neo-fg mb-1.5";
const fieldIconClass = "pointer-events-none absolute left-3 top-3.5 text-neo-muted max-md:hidden";

const roleSlug = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

/* ---------------- PAGE ---------------- */

const Careers = () => {
  const [form, setForm] = useState<CareerFormData>({
    name: "",
    email: "",
    contact: "",
    role: "",
    experience: "",
    resumeLink: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [openRole, setOpenRole] = useState<string | null>(null);

  const applyForRole = (title: string) => {
    setForm((prev) => ({ ...prev, role: title }));
    setTimeout(() => {
      document.getElementById("careers-apply")?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await addDoc(collection(db, "careerApplications"), {
        ...form,
        createdAt: serverTimestamp(),
      });

      alert(
        "✅ Application submitted successfully!\n\nOur team will review your profile and contact you soon.\n\n📧 theconsistentacademy@gmail.com"
      );

      setForm({
        name: "",
        email: "",
        contact: "",
        role: "",
        experience: "",
        resumeLink: "",
        message: "",
      });
    } catch (error) {
      console.error("Career form error:", error);
      alert("❌ Something went wrong. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neo-base overflow-x-hidden">
      <SEO 
        {...routeSeo("/careers")}
      />
      <Navbar />
      <main>
      {/* HERO */}
      <div className="pt-28 pb-2 max-md:pt-[4.5rem] max-md:pb-0">
        <div className="text-center max-w-6xl mx-auto max-md:px-5 max-md:text-left">
          <AnimatedHeading>
            Join The <span className="text-gradient">Consistent</span> Academy
          </AnimatedHeading>

          <AnimatedText className="text-muted-foreground text-lg mt-4 max-md:mt-1.5 max-md:text-[0.95rem] max-md:leading-normal">
            We're always looking for passionate educators and mentors who believe
            in consistent growth and meaningful learning.
          </AnimatedText>
        </div>
      </div>

      {/* ROLES */}
      <div className="py-6 max-md:py-4">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 max-md:px-5">
          <div className="md:hidden mb-2 flex items-baseline justify-between gap-3">
            <h2 className="text-lg font-bold text-neo-fg">Roles</h2>
            <p className="text-[0.8125rem] text-neo-muted">Part-time / Full-time</p>
          </div>
          {/* Tap / Enter on a role reveals its details inline (no hover-only content). */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 grid-flow-row-dense max-md:grid-cols-1 max-md:gap-0 max-md:divide-y max-md:divide-neo-fg/10 max-md:rounded-3xl max-md:neo-surface max-md:px-4 max-md:py-1">
            {roleDetails.map((role) => {
              const slug = roleSlug(role.title);
              const isOpen = openRole === role.title;
              return (
                <Fragment key={role.title}>
                  <button
                    type="button"
                    id={`role-${slug}`}
                    aria-expanded={isOpen}
                    aria-controls={`role-${slug}-details`}
                    onClick={() => setOpenRole(isOpen ? null : role.title)}
                    className={cn(
                      "w-full min-h-11 rounded-neo-card p-4 text-center text-neo-fg outline-none transition-shadow duration-200 focus-visible:shadow-neo-focus",
                      "max-md:flex max-md:min-h-12 max-md:items-center max-md:justify-between max-md:gap-3 max-md:rounded-none max-md:px-0 max-md:py-2 max-md:text-left",
                      isOpen ? "md:neo-inset" : "md:neo-surface md:hover:shadow-neo-lifted"
                    )}
                  >
                    <span className="flex flex-col items-center justify-center gap-1.5">
                      <Briefcase className="text-neo-accent max-md:hidden" size={20} aria-hidden="true" />
                      <span className="font-semibold text-sm max-md:text-base max-md:leading-snug">{role.title}</span>
                    </span>
                    <span className="mt-2 flex items-center justify-center gap-1 text-xs text-neo-muted max-md:mt-0">
                      <span className="max-md:hidden">Part-time / Full-time</span>
                      <ChevronDown
                        size={14}
                        aria-hidden="true"
                        className={cn("transition-transform duration-200", isOpen && "rotate-180")}
                      />
                    </span>
                  </button>

                  <div
                    id={`role-${slug}-details`}
                    role="region"
                    aria-labelledby={`role-${slug}`}
                    hidden={!isOpen}
                    className="col-span-full rounded-neo-card p-6 text-left md:neo-inset max-md:rounded-none max-md:!border-t-0 max-md:px-0 max-md:pb-4 max-md:pt-1"
                  >
                    <div className="space-y-4 max-md:space-y-3 max-w-3xl">
                      <div className="max-md:hidden">
                        <h3 className="text-base font-bold text-neo-fg">{role.title}</h3>
                        <p className="text-xs text-neo-muted">Part-time / Full-time</p>
                      </div>

                      <p className="text-sm leading-relaxed text-neo-fg">{role.description}</p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-md:gap-3">
                        <div className="space-y-1.5">
                          <h4 className="font-semibold text-neo-accent-deep text-sm">Key Responsibilities</h4>
                          <ul className="list-disc space-y-1 pl-5 text-sm text-neo-muted marker:text-neo-accent">
                            {role.responsibilities.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="space-y-1.5">
                          <h4 className="font-semibold text-neo-accent-deep text-sm">Requirements</h4>
                          <ul className="list-disc space-y-1 pl-5 text-sm text-neo-muted marker:text-neo-accent">
                            {role.requirements.map((item, idx) => (
                              <li key={idx}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      <NeumorphicButton type="button" onClick={() => applyForRole(role.title)}>
                        Apply for this role
                        <ArrowRight size={16} />
                      </NeumorphicButton>
                    </div>
                  </div>
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>

      {/* FORM */}
      <div className="py-6 max-md:pt-1 max-md:pb-7 max-md:scroll-mt-16" id="careers-apply">
        <div className="max-w-3xl mx-auto max-md:px-5">
          <NeumorphicCard className="p-8">
            <div className="text-center mb-6 max-md:mb-4 max-md:text-left">
              <AnimatedHeading className="text-primary max-md:text-xl">
                Apply Now
              </AnimatedHeading>
              <AnimatedText className="text-muted-foreground mt-2 max-md:mt-1 max-md:text-sm">
                Your application will be securely stored and reviewed by our
                team.
              </AnimatedText>

              <p className="mt-3 text-sm text-primary-dark flex justify-center items-center gap-2 max-md:mt-1.5 max-md:justify-start">
                <Mail size={16} />
                theconsistentacademy@gmail.com
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 max-md:space-y-3.5">
              {/* Name */}
              <div>
                <label htmlFor="career-name" className={labelClass}>
                  Full Name
                </label>
                <div className="relative">
                  <User className={fieldIconClass} size={18} aria-hidden="true" />
                  <input
                    type="text"
                    id="career-name"
                    name="name"
                    required
                    value={form.name}
                    onChange={handleChange}
                    className={cn(fieldClass, "pl-10 max-md:pl-4")}
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="career-email" className={labelClass}>
                  Email Address
                </label>
                <div className="relative">
                  <Mail className={fieldIconClass} size={18} aria-hidden="true" />
                  <input
                    type="email"
                    id="career-email"
                    name="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    className={cn(fieldClass, "pl-10 max-md:pl-4")}
                  />
                </div>
              </div>

              {/* Contact */}
              <div>
                <label htmlFor="career-contact" className={labelClass}>
                  Contact Number
                </label>
                <div className="relative">
                  <Phone className={fieldIconClass} size={18} aria-hidden="true" />
                  <input
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    id="career-contact"
                    name="contact"
                    required
                    value={form.contact}
                    onChange={handleChange}
                    className={cn(fieldClass, "pl-10 max-md:pl-4")}
                  />
                </div>
              </div>

              {/* Role */}
              <div>
                <label htmlFor="career-role" className={labelClass}>
                  Applying For
                </label>
                <select
                  id="career-role"
                  name="role"
                  required
                  value={form.role}
                  onChange={handleChange}
                  className={fieldClass}
                >
                  <option value="">Select a role</option>
                  {roleDetails.map((role) => (
                    <option key={role.title} value={role.title}>{role.title}</option>
                  ))}
                </select>
              </div>

              {/* Experience */}
              <div>
                <label htmlFor="career-experience" className={labelClass}>
                  Years of Experience
                </label>
                <input
                  type="text"
                  id="career-experience"
                  name="experience"
                  required
                  value={form.experience}
                  onChange={handleChange}
                  className={fieldClass}
                />
              </div>

              {/* Resume Link */}
              <div>
                <label htmlFor="career-resumeLink" className={labelClass}>
                  Resume Link<span className="max-md:hidden"> (make sure the link is accessible)</span>
                </label>
                <div className="relative">
                  <FileText className={fieldIconClass} size={18} aria-hidden="true" />
                  <input
                    type="url"
                    id="career-resumeLink"
                    name="resumeLink"
                    required
                    placeholder="https://drive.google.com/..."
                    aria-describedby="career-resumeLink-hint"
                    value={form.resumeLink}
                    onChange={handleChange}
                    className={cn(fieldClass, "pl-10 max-md:pl-4")}
                  />
                </div>
                <p id="career-resumeLink-hint" className="text-xs text-neo-muted mt-1 max-md:text-[0.8125rem]">
                  Upload your resume to Google Drive and paste the link here
                  <span className="md:hidden"> (make sure the link is accessible)</span>
                </p>
              </div>

              {/* Message */}
              <div>
                <label htmlFor="career-message" className={labelClass}>
                  Brief Introduction
                </label>
                <textarea
                  id="career-message"
                  name="message"
                  rows={4}
                  required
                  value={form.message}
                  onChange={handleChange}
                  className={cn(fieldClass, "max-md:block")}
                />
              </div>

              {/* Submit */}
              <div className="pt-2 text-center">
                <NeumorphicButton type="submit" size="lg" disabled={loading} className="max-md:w-full">
                  {loading ? "Submitting..." : "Submit Application"}
                  <ArrowRight size={18} />
                </NeumorphicButton>
              </div>
            </form>
          </NeumorphicCard>
        </div>
      </div>
      </main>
      <Footer />
    </div>
  );
};

export default Careers;

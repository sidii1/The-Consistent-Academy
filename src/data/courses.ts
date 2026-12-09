import type { Course } from "@/types/course";

/**
 * Course catalogue content (data only, no React), shared by the Courses page, the
 * per-course pages and the build-time SEO scripts. Prices are NOT taken from here:
 * they always come from src/shared/pricing.ts (what is actually charged).
 */

export const courses: Course[] = [
  {
    productId: "course-english-proficiency",
    slug: "ielts-toefl-pte-celpip-preparation",
    title: "IELTS | TOEFL | PTE | CELPIP Preparation Course",
    subtitle: "Global English Proficiency Master Programme",
    description: "Comprehensive training for all four modules with real proficiency focus, not just exam tricks.",
    overview: "The programme covers Listening, Reading, Writing and Speaking for IELTS, TOEFL, PTE and CELPIP. Each module explains how the task types work across the four exams, then moves into practice tasks, mock tests and feedback on your writing and speaking. You can take the full course or a single skill.",
    outcomes: [
      "Know the format, timing and question types of each section across IELTS, TOEFL, PTE and CELPIP",
      "Take useful notes and keep track of answers through fast or unfamiliar audio",
      "Skim, scan and recognise paraphrasing to answer reading questions within time",
      "Plan and write Task 1 reports or letters and Task 2 essays with a clear structure",
      "Give longer, more fluent spoken answers with clearer pronunciation",
      "Use mock test results and feedback to decide where to focus next",
    ],
    image: "/courses/img1.webp",
    hours: "20 Hours",
    price: "11999/-",
    modules: 4,
    targetAudience: "Students & professionals aiming for international study, migration, work, or permanent residency.",
    promise: "To build real English proficiency and test confidence, not just exam tricks.",
    highlights: [
      "Full course (All 4 skills): ₹11,999",
    "Single skill option (Speaking / Writing / Reading): ₹4,000",
    "7 hours per individual skill module",
    "Study material provided",
    "Regular practice tasks",
    "Mock tests",
    "Writing assessments & detailed feedback",
    "Speaking evaluations"
    ],
    moduleDetails: [
      {
        title: "Module 1: Listening Mastery",
        duration: "5 Hours",
        summary: "How each exam tests listening, the common question types, and the habits that stop you losing marks to distractors and speed.",
        topics: [
          "Listening test formats (IELTS / TOEFL / PTE / CELPIP)",
          "MCQs, Sentence completion, Form/note completion",
          "Matching, Maps & diagrams",
          "Identifying distractors",
          "Handling fast speech & unfamiliar vocabulary",
          "Note-taking strategies",
          "Time management"
        ]
      },
      {
        title: "Module 2: Reading Mastery",
        duration: "5 Hours",
        summary: "Techniques for reading quickly and accurately, and for handling each question type within the time limit.",
        topics: [
          "Reading formats (all exams)",
          "Skimming & scanning techniques",
          "True/False/Not Given, Yes/No/Not Given",
          "Matching headings",
          "Sentence & summary completion",
          "MCQs and vocabulary in context",
          "Paraphrasing recognition",
          "Time allocation per passage"
        ]
      },
      {
        title: "Module 3: Writing Mastery",
        duration: "5 Hours",
        summary: "Task 1 and Task 2 in academic and general formats, from planning to a finished response with fewer errors.",
        topics: [
          "Task 1: Academic (graphs, charts, processes, maps)",
          "Task 1: General (formal/semi-formal/informal letters)",
          "Report structure & data comparison",
          "Task 2: Essay types (opinion, discussion, problem-solution)",
          "Planning & paragraph structure",
          "Introductions & conclusions",
          "Cohesive devices",
          "Avoiding common grammar errors"
        ]
      },
      {
        title: "Module 4: Speaking Mastery",
        duration: "5 Hours",
        summary: "Speaking formats across the exams, with practice on long turns, discussion questions and natural, extended answers.",
        topics: [
          "Speaking formats (all exams)",
          "Introductions & warm-up",
          "Cue card / long response",
          "Discussion & opinion questions",
          "Fluency-building techniques",
          "Pronunciation & intonation",
          "Expanding answers naturally",
          "Handling difficult questions",
          "Thinking-time strategies"
        ]
      }
    ]
  },
  {
    productId: "course-corporate-survival",
    slug: "corporate-survival-success-programme",
    title: "Corporate Survival & Success Programme",
    subtitle: "Fresher-Focused",
    description: "Transform into a corporate-ready professional with essential workplace skills and business etiquette.",
    overview: "A practical programme for people in their first one or two years at work. It covers how corporate workplaces actually operate, how to speak and write professionally, how to conduct yourself in meetings and teams, and how to manage your time, image and early career growth.",
    outcomes: [
      "Understand reporting lines, workplace norms and what managers expect from a new hire",
      "Speak to seniors and colleagues clearly, and ask questions at the right time",
      "Write professional emails and workplace chat messages in the right tone",
      "Contribute in meetings and give clear status updates",
      "Prioritise work, handle deadlines and own mistakes professionally",
      "Take feedback well and set early career goals",
    ],
    image: "/courses/img2.webp",
    hours: "12 Hours",
    price: "5999/-",
    modules: 6,
    targetAudience: "Freshers, graduate trainees, management trainees, first-job professionals (0–2 years experience).",
    promise: "Participants will think, speak, behave, and perform like corporate-ready professionals.",
    moduleDetails: [
      {
        title: "Module 1: Corporate Mindset & Workplace Reality",
        summary: "What changes when you move from campus to a corporate team, and the expectations nobody writes down.",
        topics: [
          "Corporate culture & unwritten rules",
          "Professional behaviour & work ethics",
          "Ownership, accountability & attitude",
          "Hierarchy & reporting lines",
          "Adjusting from campus habits to workplace expectations"
        ]
      },
      {
        title: "Module 2: Professional Communication Essentials",
        summary: "Everyday spoken communication with managers, colleagues and clients, in person and online.",
        topics: [
          "Speaking professionally with seniors & colleagues",
          "Introducing yourself at work",
          "Structuring clear responses",
          "Asking questions the right way",
          "Telephone & virtual meeting etiquette"
        ]
      },
      {
        title: "Module 3: Email, Chat & Workplace Writing",
        summary: "Written communication that is clear, correct and appropriate for the channel.",
        topics: [
          "Professional emails (requests, follow-ups, apologies)",
          "Corporate WhatsApp / Teams / Slack etiquette",
          "Subject lines, tone & clarity",
          "Using reply, reply-all, cc and bcc correctly",
          "Avoiding casual or risky language"
        ]
      },
      {
        title: "Module 4: Meetings, Teamwork & Office Dynamics",
        summary: "How to be a useful participant in meetings and a reliable member of a team.",
        topics: [
          "Behaviour in meetings",
          "When to speak & when to stay silent",
          "Giving updates & status reports",
          "Noting and following up on action items",
          "Team collaboration etiquette"
        ]
      },
      {
        title: "Module 5: Personal Effectiveness & Image",
        summary: "Managing your workload and the way you come across under pressure.",
        topics: [
          "Time management & prioritisation",
          "Planning your day and week",
          "Handling pressure & deadlines",
          "Dressing, body language & presence",
          "Managing mistakes professionally"
        ]
      },
      {
        title: "Module 6: Career Growth & Corporate Intelligence",
        summary: "Building the habits and relationships that help you grow beyond your first role.",
        topics: [
          "Handling feedback positively",
          "Building a working relationship with your manager",
          "Managing office politics ethically",
          "Speaking up for growth",
          "Early career goal setting"
        ]
      }
    ]
  },
  {
    productId: "course-crack-interview",
    slug: "interview-preparation-course",
    title: "Interview Preparation Course",
    subtitle: "21 Days | Build Confidence. Showcase Your Story. Get Hired!",
    description: "A focused, practical 21-day programme to build a strong CV, prepare your key answers and present your experience with evidence and stories.",
    overview: "Over 21 days you build what an interview actually needs: a clear CV, confident answers to the opening questions, an evidence box of your achievements, skills and projects, and short stories that show how you work. Each batch meets for an hour in the evening and you practise daily, so you prepare steadily instead of cramming the night before.",
    outcomes: [
      "A CV that presents your skills, projects and achievements clearly",
      "A prepared, natural answer to \"Tell me something about yourself\"",
      "The ability to walk an interviewer through your CV with confidence",
      "An evidence box of examples you can draw on for almost any question",
      "Short, structured stories for behavioural questions",
      "The confidence that comes from rehearsing your answers out loud",
    ],
    image: "/courses/img3.webp",
    hours: "21 Days",
    price: "2100/-",
    modules: 4,
    targetAudience: "Final-year students, fresh graduates and job seekers preparing for interviews.",
    promise: "Step into your next interview with confidence: present yourself with clarity, share your work with evidence, and tell a compelling professional story.",
    highlights: [
      "Fees: ₹2,100",
      "Batch 1: 9:00 – 10:00 pm",
      "Batch 2: 10:00 – 11:00 pm",
      "Practice daily, stay consistent, build clarity, be interview ready"
    ],
    moduleDetails: [
      {
        title: "Preparation of a Winning CV",
        summary: "Your CV is usually the first thing an interviewer reads and the basis for many questions, so you start here.",
        topics: [
          "Structuring a CV that stands out",
          "Presenting skills, projects and achievements",
          "Writing clear, action-led bullet points",
          "Tailoring your CV to a job description",
          "Common CV mistakes to avoid"
        ]
      },
      {
        title: "Answering the Key Questions",
        summary: "The opening questions set the tone for the whole interview; you prepare answers that are clear, honest and in your own words.",
        topics: [
          '"Tell me something about yourself"',
          '"Walk me through your CV"',
          "Structuring an answer: present, past and future",
          "Keeping answers concise and natural",
          "Explaining gaps and career choices honestly"
        ]
      },
      {
        title: "Creating an Evidence Box",
        summary: "A personal collection of proof you can refer to, so every claim in your CV and answers is backed by an example.",
        topics: [
          "Achievements: results you can point to",
          "Skills: where and how you have used them",
          "Projects & impact: what you did and what changed",
          "Matching your evidence to the role"
        ]
      },
      {
        title: "Perfect Interview Preparation with Storytelling",
        summary: "Turning your evidence into short stories that answer behavioural questions clearly.",
        topics: [
          "Structure: shaping a story with the STAR method (situation, task, action, result)",
          "Examples: choosing stories from studies, projects, internships or work",
          "Answering behavioural and situational questions",
          "Practice: rehearsing aloud until answers feel natural"
        ]
      }
    ]
  },
  {
    productId: "course-dining-etiquette",
    slug: "corporate-dining-etiquette-masterclass",
    title: "Corporate Dining & Social Etiquette Masterclass",
    subtitle: "Because your career is also built outside the meeting room",
    description: "Master professional dining and social etiquette for business meals, office events and networking.",
    overview: "Many working relationships are built over lunches, client dinners, office parties and networking events. This masterclass covers how to present yourself at those occasions, handle Indian and Western dining settings, manage drinks without pressure, make conversation, and recover gracefully from awkward moments.",
    outcomes: [
      "Greet and introduce yourself and others confidently at professional events",
      "Use cutlery, glassware and napkins correctly at a formal or semi-formal meal",
      "Order sensibly and follow the host's lead at a business meal",
      "Decline drinks politely and keep professional boundaries",
      "Start, sustain and leave conversations comfortably",
      "Dress appropriately for different kinds of corporate events",
    ],
    image: "/courses/img4.webp",
    hours: "6 Hours",
    price: "2999/-",
    modules: 6,
    targetAudience: "Freshers, management trainees, graduate hires, young professionals (0–3 years). Separate batches for boys and girls.",
    moduleDetails: [
      {
        title: "Module 1: Social Presence & First Impressions",
        summary: "How you arrive, greet and carry yourself before the meal or event has even started.",
        topics: [
          "Corporate social culture",
          "Professional greetings",
          "Introducing yourself and others",
          "Handshakes, name tags and business cards",
          "Confidence without arrogance"
        ]
      },
      {
        title: "Module 2: Dining Etiquette (Indian & Global)",
        summary: "Table manners for Indian and Western settings, from being seated to finishing the meal.",
        topics: [
          "Table manners",
          "Cutlery & seating",
          "Reading a place setting: plates, glasses and napkin",
          "Continental and American styles of using cutlery",
          "Ordering food",
          "Do's & don'ts"
        ]
      },
      {
        title: "Module 3: Wine & Beverage Etiquette",
        summary: "Handling drinks at work events comfortably, whether or not you drink.",
        topics: [
          "Beverage basics",
          "Toasts and non-alcoholic choices",
          "Declining drinks gracefully",
          "Professional boundaries"
        ]
      },
      {
        title: "Module 4: Conversation & Networking",
        summary: "Making conversation that builds relationships without overstepping.",
        topics: [
          "Small talk",
          "Safe vs risky topics",
          "Joining a group conversation",
          "Exiting conversations politely",
          "Following up after an event"
        ]
      },
      {
        title: "Module 5: Dress, Grooming & Presentation",
        summary: "Choosing what to wear for different occasions and presenting yourself well.",
        topics: [
          "Event dressing",
          "Reading dress codes: formal, business and smart casual",
          "Hygiene & grooming",
          "Cultural sensitivity"
        ]
      },
      {
        title: "Module 6: Emotional & Social Intelligence",
        summary: "Reading the room and responding with tact when things don't go to plan.",
        topics: [
          "Respect & empathy",
          "Handling awkward moments",
          "Recovering from small mistakes at the table",
          "Professional ethics"
        ]
      }
    ]
  },
  {
    productId: "course-manager-leadership",
    slug: "english-leadership-presence-for-managers",
    title: "Advanced English & Leadership Presence for Managers",
    subtitle: "Because managers are watched before they are heard",
    description: "Build executive presence, clarity, and leadership communication credibility.",
    overview: "Twelve one-hour modules on the communication a manager is judged by: writing for senior readers, running meetings, persuading and negotiating, handling conflict and crises, coaching your team, and speaking in public. The focus is on clear, credible English in the situations managers face every week.",
    outcomes: [
      "Write emails, reports and executive summaries that get to the point",
      "Run focused meetings and present with authority",
      "Influence stakeholders and negotiate with confidence",
      "Hold difficult conversations and resolve team conflict",
      "Give feedback and coach team members constructively",
      "Communicate clearly across cultures and with remote teams",
    ],
    image: "/courses/img5.webp",
    hours: "12 Hours",
    price: "5999/-",
    modules: 12,
    targetAudience: "Mid-level managers, team leads, first-time managers, senior executives.",
    promise: "To build executive presence, clarity, and leadership communication credibility.",
    moduleDetails: [
      {
        title: "Leadership Communication Essentials",
        duration: "1 Hour",
        topics: [
          "Executive presence fundamentals",
          "Leadership communication styles",
          "Building credibility through communication"
        ]
      },
      {
        title: "Advanced Business Writing",
        duration: "1 Hour",
        topics: [
          "Strategic emails and reports",
          "Executive summaries",
          "Persuasive business proposals"
        ]
      },
      {
        title: "Leading Meetings & Presentations",
        duration: "1 Hour",
        topics: [
          "Facilitating productive meetings",
          "Commanding attention in presentations",
          "Handling difficult discussions"
        ]
      },
      {
        title: "Influencing & Persuasion",
        duration: "1 Hour",
        topics: [
          "Persuasive communication techniques",
          "Stakeholder management",
          "Negotiation skills"
        ]
      },
      {
        title: "Conflict Resolution",
        duration: "1 Hour",
        topics: [
          "Managing team conflicts",
          "Difficult conversations",
          "Mediation techniques"
        ]
      },
      {
        title: "Cross-Cultural Communication",
        duration: "1 Hour",
        topics: [
          "Global business etiquette",
          "Cultural sensitivity",
          "Virtual team management"
        ]
      },
      {
        title: "Strategic Thinking & Articulation",
        duration: "1 Hour",
        topics: [
          "Communicating vision",
          "Strategic storytelling",
          "Thought leadership"
        ]
      },
      {
        title: "Crisis Communication",
        duration: "1 Hour",
        topics: [
          "Managing communication in crisis",
          "Damage control",
          "Transparent leadership"
        ]
      },
      {
        title: "Coaching & Feedback",
        duration: "1 Hour",
        topics: [
          "Giving constructive feedback",
          "Coaching conversations",
          "Performance discussions"
        ]
      },
      {
        title: "Personal Branding for Leaders",
        duration: "1 Hour",
        topics: [
          "Building executive brand",
          "LinkedIn presence",
          "Thought leadership content"
        ]
      },
      {
        title: "Public Speaking for Leaders",
        duration: "1 Hour",
        topics: [
          "Conference presentations",
          "Panel discussions",
          "Media interactions"
        ]
      },
      {
        title: "Emotional Intelligence in Leadership",
        duration: "1 Hour",
        topics: [
          "Self-awareness in communication",
          "Empathetic leadership",
          "Managing emotions under pressure"
        ]
      }
    ]
  },
  {
    productId: "course-communication-skill",
    slug: "communication-skill-training",
    title: "Communication Skill Training",
    description: "Clear, confident, and professional communication in interviews, meetings, and public speaking.",
    overview: "The course works on how you sound and how you come across: clear articulation, smooth fluency, a wider professional vocabulary, fewer fillers and better pronunciation. It then brings these together in public speaking practice and confidence-building, so the improvements carry into interviews, meetings and presentations.",
    outcomes: [
      "Speak clearly, at a steady pace that listeners can follow",
      "Replace fillers like \"um\" and \"like\" with deliberate pauses",
      "Choose words and phrases that suit professional settings",
      "Pronounce commonly difficult words with confidence",
      "Deliver a short talk with good stage presence",
      "Manage nervousness before speaking",
    ],
    image: "/courses/img6.webp",
    hours: "20 Hours",
    price: "4999/-",
    modules: 8,
    targetAudience: "Students, freshers, and early-career professionals.",
    promise: "Master clear, confident, and professional communication for all scenarios.",
    moduleDetails: [
      {
        title: "Module 1: Articulation",
        topics: [
          "Clear speech techniques",
          "Word pronunciation",
          "Accent neutralization",
          "Breathing and voice control for clearer speech"
        ]
      },
      {
        title: "Module 2: Fluency",
        topics: [
          "Speaking smoothly",
          "Sentence flow",
          "Natural pacing",
          "Thinking and speaking in complete ideas"
        ]
      },
      {
        title: "Module 3: Vocabulary Expansion",
        topics: [
          "Professional vocabulary",
          "Context-appropriate words",
          "Advanced expressions",
          "Replacing overused words"
        ]
      },
      {
        title: "Module 4: Avoid Fillers",
        topics: [
          "Eliminating um, ah, like",
          "Pause techniques",
          "Conscious speaking",
          "Recording and reviewing your own speech"
        ]
      },
      {
        title: "Module 5: Pronunciation & Enunciation",
        topics: [
          "Sound production",
          "Difficult words practice",
          "Clarity exercises",
          "Word stress and sentence stress"
        ]
      },
      {
        title: "Module 6: Idioms & Phrases",
        topics: [
          "Common idioms",
          "Business phrases",
          "Contextual usage",
          "When to avoid idioms with international audiences"
        ]
      },
      {
        title: "Module 7: Public Speaking",
        topics: [
          "Stage presence",
          "Audience engagement",
          "Presentation skills",
          "Structuring a short talk: opening, body and close"
        ]
      },
      {
        title: "Module 8: Confidence Building",
        topics: [
          "Overcoming fear",
          "Self-assurance techniques",
          "Positive mindset",
          "Managing nervousness before speaking"
        ]
      }
    ]
  },
  {
    productId: "course-personality-development",
    slug: "personality-development-training",
    title: "Personality Development Training",
    description: "Build a confident personality, strong body language, professional etiquette, and leadership skills.",
    overview: "A rounded programme on how you present yourself and work with others: first impressions, body language, conversation, dress, social and dining etiquette, and the basics of leadership, decision-making and negotiation.",
    outcomes: [
      "Make a confident first impression and introduce yourself well",
      "Use posture, eye contact and gestures that support what you say",
      "Start conversations and build rapport with new people",
      "Dress and groom appropriately for professional situations",
      "Follow business and dining etiquette with ease",
      "Take initiative, make decisions and handle disagreements constructively",
    ],
    image: "/courses/img7.webp",
    hours: "12 Hours",
    price: "5999/-",
    modules: 8,
    targetAudience: "Students, freshers, and early-career professionals.",
    promise: "Develop a complete professional personality with confidence and leadership qualities.",
    moduleDetails: [
      {
        title: "Module 1: First Impressions",
        topics: [
          "Creating strong first impressions",
          "Professional appearance",
          "Confidence in introductions",
          "Your self-introduction in 30 seconds"
        ]
      },
      {
        title: "Module 2: Body Language",
        topics: [
          "Posture and gestures",
          "Eye contact techniques",
          "Non-verbal communication",
          "Reading other people's body language"
        ]
      },
      {
        title: "Module 3: Starting Conversations",
        topics: [
          "Ice-breaking techniques",
          "Small talk mastery",
          "Building rapport",
          "Listening actively and asking follow-up questions"
        ]
      },
      {
        title: "Module 4: Dress for Success",
        topics: [
          "Professional wardrobe",
          "Grooming standards",
          "Situation-appropriate dressing",
          "Understanding dress codes"
        ]
      },
      {
        title: "Module 5: Social & Business Etiquette",
        topics: [
          "Professional manners",
          "Social grace",
          "Business protocol",
          "Punctuality, introductions and courtesy at work"
        ]
      },
      {
        title: "Module 6: Dining Etiquette",
        topics: [
          "Table manners",
          "Formal dining",
          "Business lunch/dinner protocol",
          "Using cutlery and napkins correctly"
        ]
      },
      {
        title: "Module 7: Leadership & Decision Making",
        topics: [
          "Leadership qualities",
          "Decision-making frameworks",
          "Taking initiative",
          "Taking responsibility for outcomes"
        ]
      },
      {
        title: "Module 8: Negotiation & Conflict Resolution",
        topics: [
          "Negotiation strategies",
          "Conflict management",
          "Win-win solutions",
          "Staying calm in disagreements"
        ]
      }
    ]
  },
  {
    productId: "course-eelta",
    slug: "eelta-english-language-teaching",
    title: "EELTA - Experiential English Language Teaching Approach",
  description: "India’s First Experiential English Teaching Certification for Global Classrooms",
  overview: "EELTA is a teacher development programme for school educators who want their students to use English with confidence, not just know its rules. Across five modules it moves from understanding learners and how language works in real communication, to building the four skills, planning lessons with authentic materials, and developing your own teaching practice.",
  outcomes: [
    "Plan lessons around real-world communication outcomes",
    "Teach reading, listening, speaking and writing as connected skills",
    "Teach vocabulary and grammar through context and use",
    "Use authentic materials such as videos, conversations and tasks in class",
    "Prepare students for international study and proficiency tests",
    "Reflect on and improve your own teaching through feedback",
  ],
    targetAudience: [
    "Pre-Primary Teachers, School Educators, Secondary School Teachers, Senior Secondary Faculty, Academic Coordinators & School Leaders"
  ],
  image: "/courses/img14.webp",
  hours: "15 Hours",
  price: "14999/-",
  modules: 5,

  moduleDetails: [
    {
      title: "Module 1: Learners, Teachers & the Global Learning Context",
      topics: [
        "Understanding learners as global communicators",
        "Role of the teacher as a facilitator, not instructor",
        "Creating classrooms aligned with international learning environments",
        "Preparing students for foreign universities and multicultural settings"
      ]
    },
    {
      title: "Module 2: Language Awareness for Real Communication",
      topics: [
        "Understanding how English works in real-life communication",
        "Moving beyond grammar to functional language use",
        "Teaching vocabulary, structure, and meaning through context and usage",
        "Building awareness for language proficiency tests (IELTS, TOEFL, PTE)"
      ]
    },
    {
      title: "Module 3: Core Language Skills for Global Competence",
      topics: [
        "Developing Reading, Listening, Speaking, and Writing as integrated skills",
        "Teaching students to think, respond, and express ideas clearly",
        "Activity-based strategies to build fluency and comprehension",
        "Aligning classroom practice with international assessment standards"
      ]
    },
    {
      title: "Module 4: Planning, Resources & Global Classroom Design",
      topics: [
        "Designing lessons for real-world communication outcomes",
        "Using authentic materials (videos, conversations, tasks)",
        "Creating immersive and English-rich environments",
        "Structuring lessons for skill-building and test readiness"
      ]
    },
    {
      title: "Module 5: Developing Professional Teaching Excellence",
      topics: [
        "Building teacher confidence and communication skills",
        "Continuous improvement through reflection and feedback",
        "Adapting to diverse learners and global expectations",
        "Becoming a 21st-century English educator"
        ]
      }
    ]
  }
];

/**
 * Kids courses. Price comes from src/shared/pricing.ts (KIDS_COURSE_PRICE) so the
 * amount shown here and the amount charged by the server can never differ.
 * `id` must match an entry in KIDS_COURSES in src/shared/pricing.ts.
 */
export const kidsCourses = [
  {
    id: "kid-mun",
    slug: "model-united-nations-mun",
    title: "Model United Nations (MUN) Course",
    description: "Learn diplomacy, debate and global affairs the way real delegates do.",
    overview:
      "A 7-day introduction to Model United Nations. Students learn how the UN and its committees work, research a country's position, and practise speeches, debate, negotiation and resolution drafting the way delegates do in committee.",
    duration: "7 Days",
    image: "/courses/2SMS08520.webp",
    rich: true,
    features: [
      "Understanding MUN & Global Affairs: Learn about UN structures, committees, international relations, and current global issues.",
      "Research & Country Representation: Master country research and foreign policy analysis.",
      "Public Speaking & Diplomacy: Develop confident speeches, persuasive communication, and diplomatic language.",
      "Debating & Negotiation: Practise moderated caucuses, POIs, lobbying, alliances, and conflict resolution.",
      "Resolution Drafting & Conference Strategy: Learn to draft resolutions, propose solutions, follow MUN ROPs, and participate effectively in committees.",
    ],
  },
    {
    id: "kid-story",
    slug: "craft-your-own-story",
    title: "Craft Your Own Story",
    description: "21-Day Creative Writing Workshop. One Child. One Original Story. One Published Book. One Proud Young Author!",
    overview:
      "Over 21 days, each child develops an idea into a complete original story, working through characters, plot, language and editing with mentor guidance. The finished story then goes through a publishing process guided by TCA.",
    // The brief names this a "21-Day" workshop while also asking for 7 days on all courses;
    // the explicit workshop name wins here. Change to "7 Days" if 7 was intended.
    duration: "21 Days",
    image: "/courses/img12.webp",
    rich: true,
    features: [
      "Imagine & Create: Discover story ideas, develop imagination, and turn everyday experiences into exciting narratives.",
      "Build Characters & Plots: Learn character development, story structure, settings, conflicts, and engaging endings.",
      "Master Creative Writing: Develop vocabulary, descriptive writing, dialogue, grammar, and storytelling techniques.",
      "Write & Refine Your Story: Work with mentors through guided writing, editing, feedback, and illustrations.",
      "Publish Your Own Book: Complete an original story or book authored by the child, with TCA guiding the publishing process and helping bring the young author's work to life.",
    ],
  },
  {
    id: "kid-case-study",
    slug: "case-study-critical-thinking-workshop",
    title: "Case Study & Critical Thinking Workshop",
    description: "Learn to analyse real-world problems and defend well-reasoned solutions.",
    overview:
      "A 7-day workshop built around real-world case studies. Students learn to define a problem, gather and weigh evidence, compare possible solutions, and present and defend their recommendation in discussion.",
    duration: "7 Days",
    image: "/courses/img10.webp",
    rich: true,
    features: [
      "Problem Identification: Learn to identify real-world problems, understand their context, and distinguish symptoms from root causes.",
      "Research & Information Analysis: Gather relevant information, evaluate evidence, and interpret facts to understand complex situations.",
      "Critical & Analytical Thinking: Apply logical reasoning, question assumptions, and examine challenges from multiple perspectives.",
      "Solution Development & Decision-Making: Generate practical solutions, evaluate alternatives, and justify decisions using evidence.",
      "Presentation & Reflection: Present case analyses, defend recommendations, participate in discussions, and develop confidence in problem-solving.",
    ],
  },
  {
    id: "kid-essay",
    slug: "international-essay-writing-preparation",
    title: "International Essay Writing Competition Preparation",
    description: "Prepare original, well-argued essays for national and international competitions.",
    overview:
      "A 7-day course for students preparing to enter essay competitions. It covers reading a prompt closely, researching and building an argument, structuring and polishing the essay, and timed writing practice with feedback.",
    duration: "7 Days",
    image: "/courses/img11.webp",
    rich: true,
    features: [
      "Understanding Competition Themes: Learn to interpret essay prompts, understand themes, and develop original perspectives aligned with international competition standards.",
      "Research & Idea Development: Strengthen research skills, gather credible information, and build well-supported arguments.",
      "Advanced Writing Techniques: Master essay structure, impactful introductions, coherent paragraphs, persuasive arguments, and memorable conclusions.",
      "Language & Editorial Excellence: Enhance vocabulary, grammar, sentence variety, originality, coherence, and writing style.",
      "Competition Readiness & Mentorship: Practise timed writing, receive expert feedback, refine submissions, and prepare essays for national and international competitions.",
    ],
  },
  {
    id: "kid-tedx",
    slug: "tedx-toastmaster-training",
    title: "TEDx & Toastmaster Training",
    description: "Builds confidence and stage presence in young learners.",
    overview:
      "A 7-day programme that helps young learners speak in front of an audience. Children practise planning a short talk, using their voice and body language, and handling nerves, working towards a TED-style talk of their own.",
    duration: "7 Days",
    image: "/courses/img9.webp",
    rich: true,
    features: [
      "Reduced Stage Fear: Practise speaking in front of others in a supportive setting to ease nervousness.",
      "Body Language & Projection: Improve posture, gestures, eye contact and voice projection.",
      "Speech Structuring Techniques: Plan a talk with a clear opening, a focused middle and a memorable close.",
      "Toastmasters-Style Confidence: Build confidence through short prepared and impromptu speaking turns.",
      "TED Talk Style Preparation: Choose an idea worth sharing, shape it into a short talk and rehearse the delivery.",
      "Holistic Personality Development: Grow in confidence, listening and self-expression beyond the stage.",
    ],
  },
  {
    id: "kid-grammar",
    slug: "grammar-foundations",
    title: "Grammar Foundations",
    description: "Strong grammar basics for clear and correct communication.",
    overview:
      "A 7-day course on the grammar children need to write and speak correctly: parts of speech, sentence construction, tenses, subject-verb agreement and punctuation, with exercises to apply each rule.",
    duration: "7 Days",
    image: "/courses/grammar.webp",
    rich: true,
    features: [
      "Sentence Construction: Build complete, varied sentences and avoid fragments and run-ons.",
      "Correct Punctuation: Use full stops, commas, question marks, apostrophes and quotation marks correctly.",
      "Parts of Speech: Identify nouns, pronouns, verbs, adjectives, adverbs, prepositions and conjunctions.",
      "Verb Tenses: Use past, present and future tenses consistently.",
      "Subject-Verb Agreement: Match verbs to singular and plural subjects.",
      "Effective Communication: Apply grammar rules in your own writing and speech.",
    ],
  },
  // {
  //   id: "kid-creative",
  //   title: "Creative Writing",
  //   description: "Encourages imagination and expressive writing skills.",
  //   duration: "7 Days",
  //   image: "/courses/img11.webp",
  //   features: [
  //     "Idea generation & imagination",
  //     "Story structure (Beginning–Middle–End)",
  //     "Character creation",
  //     "Descriptive writing",
  //     "Emotional expression",
  //   ],
  // },
];

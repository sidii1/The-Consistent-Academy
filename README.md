# The Consistent Academy
https://theconsistentacademy.in/

A high-performance, visually engaging educational platform built for **The Consistent Academy**. This website is designed to showcase expert-led language courses (IELTS, TOEFL, PTE) and professional development training


## ✨ Features

* **Interactive Course Catalog:** Dynamic flowing menus and expandable cards featuring courses ranging from Corporate Survival to Kids' Grammar.
* **Seamless Test framework:** Integrated testing interfaces that allow students to evaluate their skills directly on the platform.
* **Responsive Contact System:** Integration with Firebase and Resend for seamless inquiry handling.

## 🛠️ Tech Stack

### Frontend

* **React 18** (Vite-powered)
* **TypeScript** for type-safe development
* **Tailwind CSS** for styling
* **Shadcn UI & Radix UI** for accessible, unstyled components
* **Framer Motion & GSAP** for high-end animations

### Backend & Infrastructure

* **Firebase:** Used for backend services and data management.
* **Resend:** Handles email communications and contact form submissions.
* **Vercel:** Hosting and serverless API routes.
* **RazorPay** Payment integration

## 📂 Project Structure

```text
api/              # Vercel serverless routes (contact, enquiries, Razorpay payments)
functions/        # Firebase Cloud Functions (separate npm package)
shared/           # Code shared by api/ and src/ (pricing, receipts)
scripts/          # Build and asset scripts (sitemap, SEO pages, image optimisation)
public/           # Static files served as-is (optimised WebP images, robots.txt, sitemap)
docs/             # ARCHITECTURE.md, PAYMENTS.md and source content (CC Club manual, test banks)
src/
├── components/
│   ├── app/      # App shell: route tracking, scroll, WhatsApp button, admin guard
│   ├── home/     # Home page sections (Founder, Testimonials, loader…)
│   ├── layout/   # Navbar, Footer
│   ├── club/     # CC Club portal
│   ├── courses/, team/, tests/, admin/, payments/, auth/, mobile/
│   └── ui/       # Neumorphic components and the shadcn/ui primitives in use
├── data/         # Course, FAQ and webinar content
├── lib/          # Firebase, CC Club logic, utilities
├── pages/        # One file per route
└── seo/          # Route list and metadata used by the build
```

See `docs/ARCHITECTURE.md` for schemas and workflows and `DESIGN.md` for the design system.

## ⚙️ Local Development

1. **Clone the repository:**
```bash
git clone https://github.com/your-repo/the-consistent-academy.git

```


2. **Install dependencies:**
The project uses `npm`.
```bash
npm install

```


3. **Environment Setup:**
Copy `.env.example` to `.env` and fill in the values. Server-only keys such as `RESEND_API_KEY` are used by `api/` only.


4. **Run the development server:**
```bash
npm run dev

```



## 📄 License

This project was developed for **The Consistent Academy**. All rights reserved.

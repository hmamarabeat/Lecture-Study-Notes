# SOFTWARE SPECIFICATION DOCUMENT (SPEC.md)

## 1. PROJECT OVERVIEW & GOAL
- **Project Name:** ملخص المحاضرات الذكي (Study Chunk & Quiz Generator)
- **Type:** React (Vite) Single-Page Application (SPA) with lightweight stateless client-side text/file processing (0% database, zero persistent user data storage on servers, optional `localStorage` only for restoring the user's latest active study session in the browser).
- **Target Audience:** University and high school students revising long lecture notes, transcripts, or study guides before exams under time pressure.
- **Core Conversion Goal:** Enable a student to paste lecture text or upload a `.txt` file, generate a structured study breakdown in seconds (top 5 key ideas, key terms flashcards, and a 3-question interactive self-quiz), export/download the study sheet and quiz as a clean PDF, and complete an active revision round smoothly.

## 2. TECH STACK & ARCHITECTURAL GUARDRAILS
- **Stack:** React (Vite), Tailwind CSS, Lucide React icons (optional Framer Motion for subtle card/flashcard transitions), and PDF export support (using clean print stylesheet `@media print` plus `html2pdf.js` or reliable browser print-to-PDF export that preserves Arabic RTL shaping and layout cleanly).
- **No Unnecessary Backend Rule:** Zero database setup (no PostgreSQL, MongoDB, SQLite, or user accounts). All text chunking, key-term extraction, quiz generation, and PDF export run without storing user lectures in any database. If an optional LLM API endpoint is wired later, read its key strictly from environment variables (`import.meta.env.VITE_*` on client or `process.env.*` on server) with a deterministic client-side text analysis & question builder fallback so the app works out-of-the-box with zero missing-key crashes.
- **Language & Direction:** Enforce `<html lang="ar" dir="rtl">` and logical Tailwind utilities (`ms-*`, `me-*`, `ps-*`, `pe-*`, `text-right`) with the `Cairo` Google Font loaded in `index.html`.
- **Zero Broken Media Rule:** Avoid unverified external image URLs; use Lucide React icons and clean CSS/SVG styling so zero broken images (`<img>` errors) or console media errors occur.
- **Responsive Design:** Mobile-first layout (`375px` up to `1440px+`), stacked or responsive grids, and `overflow-x-hidden` on root containers with zero horizontal overflow on any screen size.

## 3. DESIGN SYSTEM & VISUAL TOKENS
- **Color Palette (Calm Focus Study Theme):**
  - **Background:** `#F8FAFC` (Soft Slate White)
  - **Surface / Cards:** `#FFFFFF` (Pure Card Surface) with `#E2E8F0` (1px hairline border)
  - **Primary Text:** `#0F172A` (Deep Slate Ink)
  - **Secondary Text:** `#475569` (Muted Slate Gray)
  - **Primary Accent:** `#1D4ED8` (Focused Royal Blue for primary actions & active tabs)
  - **Secondary Accent:** `#0D9488` (Study Teal for mastery progress, flashcard flips, and correct quiz feedback)
  - **Status Accents:** `#15803D` / `#DCFCE7` for correct answers, `#B91C1C` / `#FEE2E2` for incorrect answers, `#B45309` / `#FEF3C7` for short-text / validation warnings.
- **Typography, Radii & Spacing:**
  - Font family: `'Cairo', sans-serif` with clear hierarchy (`text-3xl` to `text-4xl` hero title, `text-lg` to `text-xl` section headings, `text-sm` to `text-base` body copy).
  - Border radius: `rounded-2xl` (`16px`) for main cards/panels, `rounded-xl` (`12px`) for inputs, buttons, and flashcard surfaces, `rounded-full` for pill badges and step counters.
  - Spacing rhythm: Consistent `p-5` / `p-6` card padding, `gap-4` / `gap-6` grids, and `max-w-5xl mx-auto` centered container.

## 4. FUNCTIONAL REQUIREMENTS (FR)
- **FR-01: Navigation Bar**
  - Top bar featuring the brand mark and title **"ملخّص المحاضرات"**, concise anchor links (**"ابدأ التلخيص"**، **"كيف يعمل"**، **"الأسئلة الشائعة"**), a primary CTA button **"جرّب الآن"** that scrolls smoothly to the workspace, and a responsive mobile drawer menu on small screens.
- **FR-02: Hero Section**
  - Clear Arabic headline **"حوّل المحاضرات الطويلة إلى مراجعة مركّزة في ثوانٍ"**, concise value proposition explaining how students extract top ideas, memorize key terms, and test themselves without building complex notes, primary CTA **"ابدأ تلخيص محاضرتك"**, secondary CTA **"جرّب نصاً جاهزاً"** (loads a sample lecture immediately), and three calm trust metrics (**"0% قاعدة بيانات"**، **"5 أفكار + 3 أسئلة"**، **"تصدير PDF فوري"**).
- **FR-03: Study Input & Configuration Panel (Core Workspace)**
  - Large Arabic textarea (`placeholder="الصق هنا نص المحاضرة أو الملاحظات الدراسية..."`) plus a `.txt` file upload button that reads plain text in the browser and populates the textarea.
  - Controls for **أسلوب المخرجات** (مبسّط وسريع / أكاديمي مركّز) and action buttons: **"قسّم واختبر الآن"** (primary), **"تعبئة مثال تجريبي"** (secondary), and **"مسح النص"** (clears input and active session).
  - Client-side validation: if the user submits empty text or fewer than ~30 characters, show a clear inline Arabic warning message (`"يرجى إدخال نص محاضرة أطول قليلاً ليتمكن النظام من استخراج الأفكار والمصطلحات والأسئلة بدقة."`) without crashing.
- **FR-04: Interactive Feature — Structured Study Output, 3-Question Quiz & PDF Export (The Hook)**
  - Immediately generates and displays three clean, accessible study sections from the provided text:
    1. **أهم 5 أفكار رئيسية:** Numbered list of 5 concise, distinct summary points extracted from the lecture, with a **"نسخ الأفكار"** button showing brief `"تم النسخ"` feedback.
    2. **مصطلحات لازم تحفظها:** Interactive clickable flashcard items displaying the term/concept on the front and a concise explanation/definition on the back when clicked (`"اضغط لإظهار الشرح"` / `"إخفاء الشرح"`), plus a **"تحديد كمحفوظ"** toggle.
    3. **اختبار سريع (3 أسئلة):** 3 multiple-choice questions (4 options each) generated dynamically from the lecture text. Selecting an option immediately evaluates that question, displays green/red feedback with a brief explanation of why the answer is right or wrong, updates a live score counter (`"نتيجتك: X من 3"`), and provides **"إعادة الاختبار"**.
    4. **تحميل / تصدير كـ PDF:** A prominent **"تحميل كـ PDF"** button on the study results panel that exports the generated summary (top 5 ideas, key terms & definitions, and the 3 quiz questions/answers) as a clean, well-formatted PDF file or print-ready Arabic study sheet so the student can save it directly to their device.
  - Optional `localStorage` persistence stores only the latest generated study pack (`last_study_chunk_v1`) so accidental page refreshes do not lose the current revision session, with a clear **"بدء جلسة جديدة"** reset action.
- **FR-05: How It Works / Sample Workflow Section**
  - Three step cards (**"1. الصق أو ارفع المحاضرة"**، **"2. استخرج الزبدة والمصطلحات"**، **"3. اختبر نفسك وحمّل PDF"**) accompanied by a compact sample preview card showing what a student gets from a dense chapter before exam day.
- **FR-06: Quick Feedback & Study Suggestion Form (Optional Stateless Submission)**
  - Compact feedback/request card below the workspace allowing a student to submit a quick note or feature suggestion with fields:
    - `studentName` (optional text input, label: `"الاسم (اختياري)"`)
    - `studyTopic` (required text input, label: `"المادة أو التخصص"`, validation: non-empty)
    - `feedbackType` (select: `"ملاحظة على التلخيص"`, `"اقتراح تحسين"`, `"إبلاغ عن مشكلة"`)
    - `message` (required textarea, label: `"تفاصيل ملاحظتك أو اقتراحك"`, validation: min 10 characters)
    - `botcheck` (hidden anti-spam checkbox/input required by Web3Forms)
- **FR-07: Footer**
  - Clean footer containing the brand name **"ملخّص المحاضرات"**, a clear privacy note (**"لا يتم تخزين محاضراتك في قاعدة بيانات — المعالجة فورية ومؤقتة"**), quick section links, and copyright notice (`"© 2026 ملخّص المحاضرات. جميع الحقوق محفوظة."`).

## 5. EXTERNAL INTEGRATIONS & DATA CONTRACT
- **Lecture Chunking, Quiz & PDF Export Engine:**
  - Deterministic client-side text analysis & question builder that splits input text into sentences/segments, ranks informative sentences, extracts key terms/phrases, builds 5 concise main points, creates term-definition cards, and constructs 3 four-choice questions with distractors and explanations. Supports optional external API integration if configured via environment variables without ever requiring a database.
  - PDF generation & download handler ensures all 5 ideas, key terms, and 3 quiz items are included cleanly with Arabic RTL support and graceful error handling if export is cancelled or unsupported.
- **Form Submission Integration (Web3Forms for FR-06 Feedback/Request Form):**
  - Endpoint: `POST https://api.web3forms.com/submit`
  - Access Key: Read from `import.meta.env.VITE_WEB3FORMS_ACCESS_KEY`. If the environment variable is missing or empty, do not crash; surface a clear Arabic message (`"لم يتم ضبط مفتاح الإرسال (VITE_WEB3FORMS_ACCESS_KEY) بعد. يمكنك إضافة المفتاح في إعدادات البيئة لتفعيل الإرسال."`) while preserving user input.
  - Payload (`application/json`):
    ```json
    {
      "access_key": "<VITE_WEB3FORMS_ACCESS_KEY>",
      "subject": "ملاحظة جديدة من أداة ملخّص المحاضرات",
      "from_name": "<studentName || 'طالب'>",
      "study_topic": "<studyTopic>",
      "feedback_type": "<feedbackType>",
      "message": "<message>",
      "botcheck": ""
    }
    ```
- **UI State Machine for Form Submission (`idle` | `submitting` | `success` | `error`):**
  - `idle`: Default form state; submit button enabled with label `"إرسال الملاحظة"`.
  - `submitting`: Triggered after client validation passes; submit button disabled with label `"جاري الإرسال..."` and loading indicator.
  - `success`: Triggered on HTTP 200 and `response.data.success === true`; displays a confirmation card summarizing the submitted topic and type with a **"إرسال ملاحظة أخرى"** button that resets the form back to `idle`.
  - `error`: Triggered on validation failure, missing access key, network error, or `success === false`; displays a clear Arabic error message without clearing the user's typed fields so nothing is lost.

## 6. ACCEPTANCE CRITERIA (DEFINITION OF DONE)
1. **RTL & Arabic Localization:** `<html lang="ar" dir="rtl">` is active, `Cairo` font loads cleanly, and all visible UI labels, buttons, errors, and quiz elements appear in natural Arabic with proper RTL alignment.
2. **Zero Database & Zero Broken Media:** Application runs completely without any database setup, uses Lucide icons/CSS styling with zero broken `<img>` tags or console media errors, and avoids storing raw lecture text in external databases.
3. **Sample & Custom Lecture Processing:** Clicking **"تعبئة مثال تجريبي"** or pasting custom lecture text and clicking **"قسّم واختبر الآن"** renders **5 main ideas**, **key term flashcards** that flip on click, and **3 interactive multiple-choice questions**.
4. **Interactive Quiz Grading & Reset:** Selecting an answer on any of the 3 quiz questions gives immediate visual feedback (correct/incorrect + explanation), updates the score out of 3, and allows resetting the quiz cleanly.
5. **PDF Export:** Clicking **"تحميل كـ PDF"** triggers a clean PDF download or print-to-PDF flow containing the generated ideas, terms, and quiz without breaking Arabic text or crashing the page.
6. **Input Validation & Empty State Safety:** Submitting empty or overly short lecture text displays a clear Arabic validation message rather than generating blank cards or throwing runtime exceptions.
7. **Form State Machine & Web3Forms Contract:** The feedback form validates required fields, includes hidden `botcheck`, posts JSON to `https://api.web3forms.com/submit` using `import.meta.env.VITE_WEB3FORMS_ACCESS_KEY`, handles missing key / network errors in `error` state without losing inputs, and shows a summary + reset option in `success` state.
8. **Responsive Layout:** Tested at mobile (`375px`) and desktop (`1280px`) viewports with zero horizontal overflow (`scrollWidth <= clientWidth`) and accessible buttons/inputs.

## 7. IMPLEMENTATION NOTES (v1)
- **Engine (`src/lib/engine.js`):** extractive and deterministic. Ideas are sentences taken from the lecture (shortened per output style). Terms come from definition patterns first, then from frequent two-word phrases and words. Quiz types: definition-to-term and fill-in-the-blank.
- **Minimum input:** under 30 characters is rejected. Longer text that cannot yield 5 distinct ideas, 3 terms and 3 four-option questions shows the same warning; content is never invented. Maximum 100,000 characters; `.txt` upload up to 1 MB (UTF-8, UTF-16, Windows-1256).
- **PDF:** browser print-to-PDF with a dedicated `@media print` sheet, which keeps Arabic shaping. `html2pdf.js` is not used.
- **Optional external API:** `VITE_STUDY_API_URL` receives `POST { text, mode }` and must return a pack accepted by `isValidPack`; any failure falls back to the local engine. When set, lecture text leaves the browser, so update the privacy and FAQ wording. No secret key belongs in a `VITE_*` variable.
- **Added section:** a short FAQ, required as the target of the navigation link.
- **Storage:** `last_study_chunk_v1` holds the latest pack, quiz answers and memorized flags. The raw input text is not stored.

## 8. MERGE WITH STUDENT PORTAL (v2) — overrides sections 1, 2 and FR-01/FR-02 where they differ
- **Structure:** `frontend/` (this SPA) and `backend/` (Express 5 + MongoDB). In production the backend serves `frontend/dist`.
- **Database scope:** accounts and student records only. Lectures, study packs and quiz answers never reach the backend, so the summarizer works without it.
- **Views:** `#study` (public summarizer) and `#students` (requires login). The navigation adds "سجلات الطلاب"; the menu collapses below 1024px.
- **Hero metric:** "0% قاعدة بيانات" became "0% تخزين لمحاضراتك".
- **API:** `POST /api/register`, `POST /api/login`, `GET|POST /api/students`, `PUT|DELETE /api/students/:id`. Errors are `{ "error": "..." }` in Arabic.
- **Security:** `JWT_SECRET` from the environment (tokens expire after 7 days), bcrypt password hashes, new passwords of 8+ characters, string-only input, only `name` and `email` writable, per-user ownership checks, unique account email, 20 auth attempts per 15 minutes per IP.
- **Compatibility:** same `users` and `students` collections and fields as v1. Old sessions must log in again.
- **Sign out:** also clears the saved study session.
- **Demo build:** `VITE_DEMO=true` replaces the API with in-browser sample data for previews. Never deploy it.

## 9. GEMINI ENGINE AND UI REFRESH (v3) — overrides earlier sections where they differ
- **Engine toggle:** "الوضع الذكي (Gemini AI)" or "الوضع الفوري المحلي", stored in `study_engine_v1`. Default is Gemini when a key is configured, otherwise local.
- **Request:** `POST .../v1beta/models/{VITE_GEMINI_MODEL|gemini-3.8-flash}:generateContent`, key in the `x-goog-api-key` header, strict system instruction, JSON schema via `responseFormat`. On HTTP 400 one retry uses `responseMimeType: "application/json"` with `responseJsonSchema`.
- **Response:** `keyIdeas` (exactly 5), `keyTerms` (3 to 8), `quiz` (exactly 3, 4 distinct options, `correctIndex`, `explanation`, `optionNotes`), `sufficient`, `title`. Validated before display; options are shuffled.
- **Fallback:** any failure (missing key, network, 60s timeout, HTTP error, block, bad shape) produces a local pack plus an Arabic notice with the reason, retry, and "use local". Cancel aborts the request and keeps the previous session.
- **Privacy:** no database holds lecture text. In Gemini mode the text is sent to Google, and the UI says so.
- **Key exposure:** `VITE_GEMINI_API_KEY` is embedded in the built files. Use it locally only; before public deployment move the call to a backend proxy.
- **Removed:** `VITE_STUDY_API_URL`.
- **UI:** study progress bar (memorized terms and answered questions), 3D flashcards, quiz summary, drag and drop upload.

## 10. PDF EXPORT (v4) — overrides earlier PDF notes
- **Method:** browser print-to-PDF (`src/lib/printPdf.js`, `src/print.css`). The browser shapes Arabic text, so output stays connected, RTL and selectable. No `html2pdf.js` (it rasterizes the page).
- **Sheet:** header (project, title, date, output style, engine), 5 numbered ideas, all terms with full definitions, 3 questions with options, marked correct answer and explanation.
- **Page breaks:** cards use `break-inside: avoid`; each heading stays with its first card. Page numbers appear in browsers that support `@page` margin boxes.
- **States:** the button is disabled with "جاري تجهيز الـ PDF..." while preparing. Cairo is loaded first (5s limit). Notices cover failure, a browser that shows no dialog, and a missing font. Save and cancel look identical to a web page, so no success message is claimed.

## 11. BILINGUAL STUDY EXPERIENCE (v5) — overrides earlier study-output requirements
- **Languages:** the page-level selector switches all interface labels between Arabic and English and sets the document language and direction (`ar`/RTL or `en`/LTR). Generated study content follows the language of the source lecture, independently of the selected interface language.
- **Input:** accepts searchable PDFs and supported text formats (TXT, MD, CSV, JSON, XML, YAML, LOG, and HTML), up to 10 MB. PDF text is extracted in-browser; image-only PDFs require OCR and are rejected with a clear message.
- **Local study library:** users can save, restore, and delete study sessions using `localStorage`. Raw study materials and packs are not written to MongoDB; existing accounts and student records remain unchanged.
- **Study output:** five ideas include an explanation and supporting context; local mode creates up to 20 term cards and exactly 20 quiz questions when the source supports enough distinct material. Gemini is instructed to produce 20 grounded questions and rejects insufficient material instead of inventing facts.
- **Quiz and print:** the quiz presents one question at a time, tracks progress and score out of 20, and explains answers. Print output includes the detailed ideas, terms, and all quiz questions with correct answers.

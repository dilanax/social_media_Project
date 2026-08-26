# 🎓 PULSEHUB - VIVA VOCE & SLIDE PRESENTATION DECK

**Project Title:** PulseHub – Next-Gen Community & Social Media Platform  
**Presenter / Developer:** Dilan (dilanax)  
**GitHub Repository:** [https://github.com/dilanax/social_media_Project](https://github.com/dilanax/social_media_Project)  
**Tech Stack:** Next.js 14 (App Router), TypeScript (Strict), Prisma ORM, SQLite / PostgreSQL, Tailwind CSS  

---

## 📑 TABLE OF CONTENTS
1. [Slide Deck (14 Slides & Presenter Notes)](#-slide-deck-14-slides)
2. [Live Demo Step-by-Step Walkthrough](#-live-demo-step-by-step-walkthrough)
3. [Master Viva Voce Questions & Answers](#-master-viva-voce-questions--answers)
4. [Pre-Seeded Test Credentials](#-pre-seeded-test-credentials)

---

## 🖥️ SLIDE DECK (14 SLIDES)

### 🔹 SLIDE 1: Title & Introduction
- **Title:** PulseHub: Next-Gen Full-Stack Community Platform
- **Presenter:** Dilan
- **Stack:** Next.js 14 App Router, TypeScript Strict, Prisma ORM, Tailwind CSS
> **🗣️ Presenter Script:** *"Good morning respected examiners. Today, I am proud to present **PulseHub**, a full-stack, production-grade social platform built with Next.js 14, TypeScript in strict mode, Tailwind CSS, and Prisma ORM."*

---

### 🔹 SLIDE 2: Problem Statement & Motivation
- **Spam & Content Flooding:** Rapid bot submissions degrade discussion quality.
- **Broken Comment Trees:** Hard-deleting posts destroys entire reply threads.
- **Feed Stagnation:** Chronological feeds fail to highlight engaging conversations.
- **Bait-and-Switch Modifications:** Authors altering posts after debates start.
> **🗣️ Presenter Script:** *"Modern forums suffer from bot spam, broken discussion threads from hard deletes, and stale feeds. PulseHub directly tackles these problems through sliding-window rate limiting, context-preserving soft deletion, a 10-minute edit integrity window, and gravity decay feed ranking."*

---

### 🔹 SLIDE 3: Key Project Objectives
- 🛡️ **Zero-Trust Security:** HTTP-Only JWT cookies with Zod validation.
- ⏱️ **10-Minute Edit Window:** Server-verified window prevents manipulation.
- ⚖️ **Dynamic Author Reputation:** Weighted feedback formula (+5 per upvote, -2 per downvote).
- 🗑️ **Graceful Soft Delete:** Masks content with "This post has been deleted. lol" while keeping comments.
- 📈 **Hacker News Gravity Ranking:** Dynamic feed surfacing active, fresh discussions.
> **🗣️ Presenter Script:** *"Our objective was to build an intelligent social platform with well-engineered business rules. Every interaction is guarded by both database constraints and server-side validation."*

---

### 🔹 SLIDE 4: System Architecture & Tech Stack
- **Frontend:** Next.js 14 App Router, React 18, Tailwind CSS (Glassmorphism), Lucide Icons.
- **Backend / API:** Server Components & Route Handlers (/app/api/*).
- **Database & ORM:** Prisma ORM with SQLite (Local) / PostgreSQL (Cloud).
- **Security:** jose JWT, cryptjs password hashing (10 salt rounds), Zod runtime validation.
> **🗣️ Presenter Script:** *"We utilized the unified Next.js 14 App Router. Interactive modals run as client components, while business logic and database access are encapsulated inside secure Server Route Handlers and modular service files in the lib folder."*

---

### 🔹 SLIDE 5: Database Architecture & Relational ERD
- **4 Core Models:** User, Post, Vote, Comment.
- **Compound Unique Index:** @@unique([userId, postId]) prevents duplicate voting at the database layer.
- **Referential Integrity:** onDelete: Cascade cleanly cleans up dependent relations.
- **Interactive Schema:** Visual schema accessible live at /erd.
> **🗣️ Presenter Script:** *"Our schema is strictly normalized. A key engineering highlight is the compound unique index on the Vote model, preventing race conditions and double-voting at the database level."*

---

### 🔹 SLIDE 6: Authentication & Authorization Engine
- **Flexible Login:** Supports both Username and Email authentication.
- **Stateless JWT in HTTP-Only Cookies:** Immune to XSS token theft.
- **Password Security:** Salted one-way hashing with cryptjs.
- **Access Control:** Public read-only browsing; verified authentication required for mutations.
> **🗣️ Presenter Script:** *"We avoided storing tokens in localStorage due to XSS vulnerabilities. Instead, we issue signed JWTs inside HTTP-Only cookies, verified server-side on every protected API call."*

---

### 🔹 SLIDE 7: Dynamic Voting & Reputation Engine
\text{User Reputation Score} = (\text{Upvotes Received} \times 5) - (\text{Downvotes Received} \times 2)
- **Atomic Transitions:** Upvote again removes vote; Downvote flips vote.
- **Dynamic Aggregation:** Aggregates score in real-time across all posts authored by the user.
> **🗣️ Presenter Script:** *"Community feedback translates directly to author credibility. Upvotes add +5 points, while downvotes subtract -2 points. When votes change, reputation scores update dynamically."*

---

### 🔹 SLIDE 8: 10-Minute Edit Window & Soft Delete
- **10-Minute Edit Limit:** Posts can only be edited within 600,000 ms (10 mins) of creation. Server returns HTTP 403 if expired.
- **Live Countdown Badge:** Displays real-time minutes and seconds remaining for valid posts.
- **Soft Delete:** Sets isDeleted: true, renders "This post has been deleted. lol", and keeps all user comments intact.
> **🗣️ Presenter Script:** *"To protect discussion integrity, posts can only be edited within 10 minutes. Furthermore, soft deletion masks deleted content while preserving the entire discussion thread."*

---

### 🔹 SLIDE 9: Rate Limiting & Hot Feed Ranking
\text{Rank Score} = \frac{(\text{Upvotes} - \text{Downvotes}) + (\text{Comments} \times 2) + 1}{(\text{AgeInHours} + 2)^{1.5}}
- **Rate Limiter:** Max 5 posts per hour per user. Returns HTTP 429 if exceeded.
- **Gravity Decay:** High comments and votes boost ranking, while age rapidly decays score.
> **🗣️ Presenter Script:** *"To prevent spam, we enforce a 5 posts per hour sliding-window limit. Our Hot feed utilizes a Hacker News gravity formula where discussions and net votes boost score while time naturally decays it."*

---

### 🔹 SLIDE 10: UI/UX & Responsive Engineering
- Modern dark glassmorphism design with Tailwind CSS.
- Live countdown badges, animated vote buttons, and skeleton loaders.
- One-click test account switcher for rapid examiner evaluation.
- Mobile-first responsive navigation and flexible cards.
> **🗣️ Presenter Script:** *"The user interface is styled with Tailwind CSS, featuring glassmorphism cards, micro-animations, skeleton loaders, and quick demo switchers for seamless evaluation."*

---

### 🔹 SLIDE 11: Live Demonstration Plan
1. Login as **en** $\rightarrow$ Edit post created 3 mins ago (Show active timer & successful edit).
2. Login as **ob** $\rightarrow$ Attempt to edit post created >10 mins ago (Show locked/expired state).
3. View post by **charlie** $\rightarrow$ Show soft-deleted placeholder and visible comments.
4. Vote on posts $\rightarrow$ Show real-time vote toggle & profile reputation update.
5. Open **/erd** $\rightarrow$ Display interactive database diagram.
> **🗣️ Presenter Script:** *"Let us now perform a live walkthrough to demonstrate each of these features in action."*

---

### 🔹 SLIDE 12: Technical Challenges & Solutions
| Challenge | Root Cause | Implemented Solution |
| :--- | :--- | :--- |
| **Duplicate Vote Race Conditions** | Rapid concurrent clicks | Compound unique constraint @@unique([userId, postId]) in Prisma schema. |
| **Client Clock Manipulation** | Client time drift | Strict server-side validation against server timestamp. |
| **Thread Destruction on Delete** | Hard SQL cascade deletes | Soft delete flag (isDeleted: true) preserving child relations. |
> **🗣️ Presenter Script:** *"During development, we resolved several non-trivial engineering problems, such as preventing double-voting race conditions and avoiding clock drift by verifying timestamps on the server."*

---

### 🔹 SLIDE 13: Future Scope & Roadmap
- 🔄 **Real-Time Updates:** WebSockets / Server-Sent Events for live voting and instant comments.
- ⚡ **Distributed Caching:** Redis cache layer for computed Hot Feeds and rate limit counters.
- 🖼️ **Media Uploads:** AWS S3 / Cloudinary image and video attachment support.
- 🌳 **Hierarchical Threads:** Multi-level recursive reply trees.

---

### 🔹 SLIDE 14: Conclusion & Q&A
- Full-stack production-ready platform fulfilling 100% of functional requirements.
- Strict TypeScript type safety, normalized Prisma database, and modern UI.
- **GitHub Repository:** [https://github.com/dilanax/social_media_Project](https://github.com/dilanax/social_media_Project)
- **Thank You! Ready for Questions.**
> **🗣️ Presenter Script:** *"In conclusion, PulseHub illustrates how modern web frameworks like Next.js 14 and Prisma can be combined with sound business logic to create high-integrity web applications. Thank you, and I welcome your questions."*

---

## 🎯 LIVE DEMO STEP-BY-STEP WALKTHROUGH

1. **Start Development Server:** Run 
pm run dev and open http://localhost:3000.
2. **Demonstrate 10-Minute Edit Window:**
   - Click "Quick Login" $\rightarrow$ select **en** (Password: password123).
   - Open Ben's post created 3 minutes ago $\rightarrow$ Note active countdown timer.
   - Click "Edit Post", update title/content, click Save $\rightarrow$ Updates immediately.
3. **Demonstrate Edit Window Lock:**
   - Switch user $\rightarrow$ select **ob**.
   - Open Bob's post created >10 mins ago $\rightarrow$ Note "Edit window expired (10m limit)" badge / disabled edit.
4. **Demonstrate Context-Preserving Soft Delete:**
   - Open post by **charlie** $\rightarrow$ Note "This post has been deleted. lol" placeholder and author [deleted].
   - Scroll down $\rightarrow$ Show all user comments are intact.
5. **Demonstrate Voting & Dynamic Reputation:**
   - Upvote / Downvote a post $\rightarrow$ Observe instant toggle.
   - Open user profile $\rightarrow$ Show exact Reputation breakdown: (Upvotes * 5) - (Downvotes * 2).
6. **Demonstrate Interactive ERD:**
   - Navigate to http://localhost:3000/erd $\rightarrow$ Show visual schema layout.

---

## ❓ MASTER VIVA VOCE QUESTIONS & ANSWERS

**Q1: Why did you choose Next.js 14 App Router?**  
> *Answer:* Next.js 14 App Router provides a unified full-stack architecture where Server Components and Route Handlers coexist in a single codebase. This improves SEO, reduces client bundle sizes, eliminates CORS configuration headaches, and allows seamless end-to-end TypeScript type sharing between database models and frontend components.

**Q2: How do you prevent double-voting at the database and API layers?**  
> *Answer:* At the database layer, we enforce a compound unique index in Prisma (@@unique([userId, postId])). At the API layer in /api/posts/[id]/vote, we query for an existing vote: clicking the same vote removes it (toggle off), while clicking the opposite vote updates the type column.

**Q3: Explain the User Reputation formula.**  
> *Answer:* The formula is $\text{Reputation} = (\text{Upvotes} \times 5) - (\text{Downvotes} \times 2)$. We award $+5$ points per upvote to incentivize helpful contributions and deduct $-2$ points per downvote to penalize low-quality content. The score is computed dynamically across all posts authored by that user.

**Q4: How is the 10-minute edit window enforced securely?**  
> *Answer:* Enforcement happens strictly on the server in pp/api/posts/[id]/route.ts. The server compares Date.now() - post.createdAt.getTime() against 600,000 ms (10 minutes). If exceeded, the server rejects the request with HTTP 403 Forbidden, ensuring client clock tampering cannot bypass the rule.

**Q5: Why did you implement Soft Delete instead of Hard Delete?**  
> *Answer:* Hard-deleting a post (DELETE FROM Post) would cascade and delete all associated comments or cause foreign key violations. Soft delete sets isDeleted: true, replaces the content with "This post has been deleted. lol", and preserves all user comments and replies.

**Q6: Explain the Hacker News gravity ranking formula used for the Hot feed.**  
> *Answer:* The formula is $\text{Score} = \frac{(\text{Upvotes} - \text{Downvotes}) + (\text{Comments} \times 2) + 1}{(\text{AgeInHours} + 2)^{1.5}}$. Comments are weighted $\times 2$ because active discussion signifies high value. The denominator divides engagement by post age with a 1.5 exponent, naturally decaying older viral posts so fresh content can surface.

**Q7: Why store JWTs in HTTP-Only cookies instead of localStorage?**  
> *Answer:* localStorage is accessible to client-side JavaScript, making tokens vulnerable to Cross-Site Scripting (XSS) attacks. HTTP-Only cookies cannot be read or stolen by browser scripts, providing robust session security.

**Q8: How does your 5 posts/hour rate limiting work?**  
> *Answer:* In lib/rateLimit.ts, when a user attempts to post, the server counts their posts created in the last 60 minutes (createdAt >= Now - 1 hour). If the count is 5 or more, the server returns HTTP 429 Too Many Requests along with the remaining cooldown minutes.

---

## 🔑 PRE-SEEDED TEST CREDENTIALS
*(Password for all test accounts: password123)*

| Username | Email | Key Test Scenario |
| :--- | :--- | :--- |
| **en** | en@example.com | Main sample user. Has post created 3 mins ago (Tests active 10-min edit window). |
| **ob** | ob@example.com | Has post created >10 mins ago (Tests edit window lock & 403 prohibition). |
| **charlie** | charlie@example.com | Author of soft-deleted post demonstrating "This post has been deleted. lol" with comments. |
| **lice** | lice@example.com | High reputation user with active discussions. |

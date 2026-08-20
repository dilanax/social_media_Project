# 🚀 PulseHub - Full-Stack Social Media & Community Platform

PulseHub is a full-stack social media application built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Prisma ORM** with **PostgreSQL** support.

---

## 🌟 Key Features & Business Rules Compliance

| Category | Implementation & Business Rule Detail |
| :--- | :--- |
| **Authentication** | Secure Register, Login, and Logout using bcrypt password hashing and HTTP-Only JWT session cookies. Protected routes for post creation, voting, and commenting. |
| **Voting System** | Real-time vote toggling & switching. Single atomic vote per user per post enforced at DB level (`@@unique([userId, postId])`).<br>• Upvote > Upvote = Remove vote<br>• Upvote > Downvote = Change vote<br>• Downvote > Downvote = Remove vote |
| **Reputation System** | Author Reputation dynamically computed across all received votes:<br>• **Upvote received** = **+5** reputation points<br>• **Downvote received** = **-2** reputation points |
| **10-Minute Edit Limit** | Posts may **ONLY** be edited within **10 minutes** of creation. Enforced on both server-side API handlers and UI with a live countdown timer. |
| **Soft Delete** | Deleting a post updates `isDeleted: true` and `deletedAt: timestamp`. Renders message `"This post has been deleted. lol"`. Associated comments remain fully visible. |
| **Post Rate Limit** | Users are restricted to a maximum of **5 posts per hour**. API returns HTTP 429 when rate limit is exceeded with reset time feedback. |
| **Ranking Algorithm** | Hot feed is sorted using a Hacker News gravity decay algorithm:<br>$$\text{Score} = \frac{(\text{Upvotes} - \text{Downvotes}) + (\text{Comments} \times 2) + 1}{(\text{AgeInHours} + 2)^{1.5}}$$ |
| **Search** | Real-time post search filtering by **Title** and **Content**. |
| **User Profile** | Displays Username, Join Date, Total Posts Count, and Reputation Score with formula breakdown. |
| **Database ERD** | Complete relational database design with interactive viewer at `/erd`. |

---

## 📐 Database ER Diagram

```mermaid
erDiagram
    USER ||--o{ POST : "creates"
    USER ||--o{ VOTE : "casts"
    USER ||--o{ COMMENT : "writes"
    POST ||--o{ VOTE : "receives"
    POST ||--o{ COMMENT : "contains"

    USER {
        string id PK
        string username UK
        string email UK
        string passwordHash
        datetime createdAt
        datetime updatedAt
    }

    POST {
        string id PK
        string title
        string content
        string authorId FK
        boolean isDeleted
        datetime deletedAt
        datetime createdAt
        datetime updatedAt
    }

    VOTE {
        string id PK
        string userId FK
        string postId FK
        string type "UPVOTE | DOWNVOTE"
        datetime createdAt
        datetime updatedAt
    }

    COMMENT {
        string id PK
        string content
        string authorId FK
        string postId FK
        boolean isDeleted
        datetime createdAt
        datetime updatedAt
    }
```

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (Strict Mode Enabled)
- **Styling**: Tailwind CSS with custom glassmorphism design system
- **Database & ORM**: PostgreSQL / SQLite (Development) with Prisma ORM
- **Authentication**: JWT (`jose`) in HTTP-Only Cookies & `bcryptjs`
- **Validation**: Zod Schemas
- **Date Utilities**: `date-fns`
- **Icons**: Lucide React

---

## ⚡ Quick Start & Setup Instructions

### 1. Prerequisites
Ensure you have **Node.js 18+** and **npm** installed.

### 2. Clone Repository & Install Dependencies
```bash
git clone <repository-url>
cd social_media_Project
npm install
```

### 3. Environment Variables
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Default `.env` contents for zero-config local testing:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="super-secret-jwt-key-antigravity-social-media-2026"
```
*(For production PostgreSQL deployments like Supabase or Neon, replace `DATABASE_URL` with your postgresql:// connection string).*

### 4. Database Setup & Seeding
Push the database schema and populate initial test data (`ben`, `alice`, `bob`, posts, votes, comments):
```bash
npx prisma db push
npx prisma db seed
```

### 5. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🔐 Demo Credentials

You can log in instantly using the **Quick Demo Login** buttons on the Login modal, or use the following pre-seeded credentials:

| Username | Email | Password | Role / Test Purpose |
| :--- | :--- | :--- | :--- |
| **ben** | `ben@example.com` | `password123` | Main sample user specified in requirements. Has post created 3 mins ago (test 10-min edit window!). |
| **alice** | `alice@example.com` | `password123` | Sample user with popular posts & comments. |
| **bob** | `bob@example.com` | `password123` | Sample user with post created >10 mins ago (test edit window expiry). |
| **charlie** | `charlie@example.com` | `password123` | Author of soft-deleted post (test `"This post has been deleted. lol"`). |

---

## 📡 API Endpoints Summary

### Auth Routes
- `POST /api/auth/register` - Create user account
- `POST /api/auth/login` - Authenticate user
- `POST /api/auth/logout` - Clear session cookie
- `GET /api/auth/me` - Fetch active user session & reputation

### Post Routes
- `GET /api/posts?sort=hot|top|new&search=query` - Fetch feed posts
- `POST /api/posts` - Create post (Enforces 5 posts/hour rate limit)
- `GET /api/posts/[id]` - Get single post details
- `PUT /api/posts/[id]` - Update post (Enforces 10-minute creation window)
- `DELETE /api/posts/[id]` - Soft delete post (`isDeleted: true`)

### Vote Route
- `POST /api/posts/[id]/vote` - Cast/toggle/switch vote & update reputation

### Comment Routes
- `GET /api/posts/[id]/comments` - List comments for post
- `POST /api/posts/[id]/comments` - Add comment under post
- `DELETE /api/comments/[id]` - Delete comment

### User Profile Route
- `GET /api/users/[username]` - Fetch user profile, reputation breakdown, and user posts

---

## 🚀 Live Deployment Instructions

To deploy to Vercel with Neon/Supabase PostgreSQL:
1. Create a PostgreSQL database on [Supabase](https://supabase.com) or [Neon](https://neon.tech).
2. Set `DATABASE_URL` in Vercel Environment Variables.
3. In `prisma/schema.prisma`, update provider to `postgresql`.
4. Deploy on Vercel with `npx prisma db push && npm run build` build command.

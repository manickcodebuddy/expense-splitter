# SplitEase

> Split expenses. Settle up. Keep friends.

A lightweight, mobile-responsive web app for tracking shared expenses and settling up with the fewest possible transactions.

---

## Local development

### Prerequisites

- Node.js 20+
- npm 10+

### Setup

```bash
# 1. Clone the repo (if you haven't already)
git clone https://github.com/manickcodebuddy/expense-splitter.git
cd expense-splitter

# 2. Configure environment variables
cp .env.example .env.local
# Open .env.local and set DATABASE_URL (see .env.example for examples)

# 3. Install dependencies and start the dev server
npm install && npm run dev
```

The app opens at **http://localhost:3000**.

> **Note:** The app will exit immediately with a clear error if any required environment variable is missing from `.env.local`.

### Available scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Start the production server |

### Environment variables

| Variable | Required | Description |
|---|---|---|
| `DATABASE_URL` | Yes | Database connection string (SQLite or PostgreSQL) |

See `.env.example` for annotated examples of each variable.

---

## Tech stack

- [Next.js 15](https://nextjs.org/) (App Router, TypeScript)
- [Tailwind CSS v4](https://tailwindcss.com/)

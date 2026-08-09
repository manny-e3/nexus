# Nexus

A professional micro-networking platform built for the **Abbey FullStack Engineer Challenge**.

Users can **register**, build a **profile**, and **follow** other members — demonstrating Authentication, Accounts, and Relationships end-to-end.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript + Vite |
| Backend | Node.js + Express + TypeScript |
| Database | PostgreSQL |
| Auth | JWT (httpOnly cookies) + bcrypt |
| Styling | Vanilla CSS (dark glassmorphism) |

---

## Prerequisites

- **Node.js** ≥ 18
- **PostgreSQL** ≥ 14 — running locally

---

## Quick Start

### 1. Clone & Configure

```bash
git clone <your-repo-url>
cd nexus

# Copy the example env file
cp .env.example .env
```

Edit `.env` and set your PostgreSQL connection string and a strong JWT secret:

```env
DATABASE_URL=postgresql://postgres:yourpassword@localhost:5432/nexus
JWT_SECRET=replace-with-a-random-64-char-string
```

### 2. Create the Database

```bash
# Using psql
psql -U postgres -c "CREATE DATABASE nexus;"
```

> The tables (`users`, `follows`) are created automatically when the server starts for the first time.

### 3. Install Dependencies

```bash
npm install
```

This installs dependencies for both `server/` and `client/` workspaces.

### 4. Run in Development

```bash
npm run dev
```

This starts:
- **API Server** → `http://localhost:5000`
- **React Client** → `http://localhost:5173`

Open `http://localhost:5173` in your browser.

---

## Project Structure

```
abbey/
├── server/                  # Express + TypeScript API
│   └── src/
│       ├── db/              # PostgreSQL pool + migrations
│       ├── middleware/      # JWT auth middleware
│       └── routes/          # auth, account, users, relationships
│
├── client/                  # React + TypeScript + Vite
│   └── src/
│       ├── api/             # Typed fetch wrappers
│       ├── contexts/        # AuthContext (global user state)
│       ├── components/      # Navbar, UserCard, FollowButton
│       └── pages/           # Auth, Feed, Profile, UserProfile
│
├── .env.example
└── package.json             # Workspace root
```

---

## API Endpoints

### Auth — `/api/auth`
| Method | Path | Description |
|---|---|---|
| `POST` | `/register` | Create account, set JWT cookie |
| `POST` | `/login` | Authenticate, set JWT cookie |
| `POST` | `/logout` | Clear JWT cookie |
| `GET` | `/me` | Get current user |

### Account — `/api/account` *(protected)*
| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Get own profile with counts |
| `PUT` | `/` | Update name, bio, headline |

### Users — `/api/users` *(protected)*
| Method | Path | Description |
|---|---|---|
| `GET` | `/` | Discover all other users |
| `GET` | `/:id` | Get a user's public profile |
| `GET` | `/:id/followers` | List a user's followers |
| `GET` | `/:id/following` | List who a user is following |

### Relationships — `/api/relationships` *(protected)*
| Method | Path | Description |
|---|---|---|
| `POST` | `/follow/:id` | Follow a user |
| `DELETE` | `/follow/:id` | Unfollow a user |

---

## Features

- ✅ **Register / Login / Logout** — JWT stored in httpOnly cookie, 7-day expiry
- ✅ **Session persistence** — `/api/auth/me` restores session on page refresh
- ✅ **Edit profile** — Update name, headline, and bio
- ✅ **Discover members** — Browse all other users with follower counts
- ✅ **Follow / Unfollow** — Asymmetric follow model with live count updates
- ✅ **Followers & Following lists** — Tabbed view on every profile
- ✅ **Protected routes** — Unauthenticated users are redirected to `/auth`
- ✅ **Dark glassmorphism UI** — Premium design with Inter font and smooth animations

---

## Design Decisions

- **Follow model** (asymmetric) rather than mutual friends — simpler, clearly demonstrates both directions
- **Migrations run on startup** — no separate migration step needed
- **Vite proxy** — client requests `/api/*` and Vite proxies to `:5000`, avoiding CORS issues in dev
- **httpOnly cookies** — more secure than `localStorage` for JWT storage

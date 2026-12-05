# Event Management

[![CI](https://github.com/sophistri/event-management/actions/workflows/ci.yml/badge.svg)](https://github.com/sophistri/event-management/actions/workflows/ci.yml)

A full-stack event platform. People can sign up, publish events, browse and search what's coming up, and register for them. Organizers see who has registered, and everyone gets a personal dashboard with analytics on participation.

The client is a React app written in strict TypeScript. The API is Node/Express on MongoDB.

## Features

- **Accounts.** Sign up with an email and a unique username, then log in with either one. Passwords are hashed with bcrypt, and the session is a JWT stored in an httpOnly cookie, so the token is never exposed to page scripts.
- **Events.** Create, edit and delete your own events (title, description, location, category, start and end time, optional capacity). Only the organizer can change or delete an event.
- **Browse and search.** Paginated event list with title search, category filter, and an "upcoming" filter that includes events still under way.
- **Registration.** Register for an event or cancel. Capacity is enforced on the server, and a user can only register once per event.
- **Organizer view.** The organizer of an event sees the list of attendees and when each registered.
- **Dashboards.** *My events*, *My registrations*, and an analytics page: total events and registrations, average fill rate, registrations over time, and attendance per event.
- **Pixel-art UI.** A hand-drawn sprite icon component (rendered as crisp SVG) and a retro theme.

## Tech stack

| Layer | Tools |
| --- | --- |
| Client | React 18, Vite, TypeScript (strict), React Router, axios, Recharts |
| Server | Node.js, Express 4, Mongoose 8, zod, bcrypt, jsonwebtoken |
| Database | MongoDB |
| CI | GitHub Actions |

## Getting started

### Prerequisites

- Node.js 24 (the version CI uses)
- MongoDB running locally (see below)

### 1. MongoDB

Run MongoDB on your own machine. Either install MongoDB Community Server, or start a container:

```bash
docker run -d --name event-mongo -p 27017:27017 -v event-mongo-data:/data/db mongo:7
```

The default connection string is `mongodb://127.0.0.1:27017/event-management`. The database is created on first write, so there is nothing to set up. (Use `127.0.0.1` rather than `localhost`: newer versions of Node can resolve `localhost` to the IPv6 address, which MongoDB isn't listening on by default.)

A hosted cluster such as MongoDB Atlas also works. Put its connection string in `MONGODB_URI` instead.

### 2. Server

```bash
cd server
cp .env.example .env     # then set JWT_SECRET
npm install
npm run dev              # http://localhost:5000
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret used to sign login tokens. Use a long random value |
| `JWT_EXPIRY` | Token lifetime (optional, default `7d`) |
| `CLIENT_URL` | Exact origin of the client, used for CORS (no default, so set it) |
| `PORT` | Server port (optional, default `5000`) |

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Set `NODE_ENV=production` in deployed environments so the auth cookie is marked `secure`.

### 3. Client

```bash
cd client
cp .env.example .env
npm install
npm run dev              # http://localhost:5173
```

`VITE_API_URL` is the base URL of the API, including `/api`. `CLIENT_URL` on the server must match the address you open the client on exactly (`localhost` and `127.0.0.1` count as different origins), otherwise the browser will not send the login cookie.

## Scripts

Run these from `client/`:

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run typecheck` | Type-check the project with `tsc --noEmit` |
| `npm run build` | Production build |

The server has `npm run dev` (nodemon) and `npm start`.

## Project structure

```
event-management/
├── client/                 React + TypeScript (Vite)
│   └── src/
│       ├── api/            axios client, typed API functions, error helper
│       ├── types/          TypeScript types for API requests and responses
│       ├── context/        auth context
│       ├── hooks/          useAuth
│       ├── components/     pixel icon, window, event rows and lists, layout
│       ├── pages/          Home, Login/Signup, Events, Dashboard
│       └── utils/          date formatting
├── server/                 Express API
│   └── src/
│       ├── models/         User, Event, Attendance (Mongoose)
│       ├── controllers/    auth, events, attendance, "me" dashboards
│       ├── routes/         route definitions
│       ├── middleware/     authenticate, request validation
│       └── validators/     zod schemas
└── .github/workflows/      CI
```

## API

All routes are under `/api`. Routes marked *login* need the auth cookie.

| Method | Path | Notes |
| --- | --- | --- |
| `POST` | `/auth/signup` | Create an account and log in |
| `POST` | `/auth/login` | Log in with `identifier` (email or username) and `password` |
| `POST` | `/auth/logout` | Clear the cookie |
| `GET` | `/auth/me` | Current user (*login*) |
| `GET` | `/events` | Query: `q`, `category`, `upcoming`, `page`, `limit` |
| `GET` | `/events/:id` | Includes `isRegistered` when logged in |
| `POST` | `/events` | Create an event (*login*) |
| `PUT` | `/events/:id` | Organizer only |
| `DELETE` | `/events/:id` | Organizer only; also removes registrations |
| `POST` | `/events/:id/rsvp` | Register (*login*) |
| `DELETE` | `/events/:id/rsvp` | Cancel registration (*login*) |
| `GET` | `/events/:id/attendees` | Organizer only |
| `GET` | `/me/events` | Events you organize (*login*) |
| `GET` | `/me/registrations` | Events you registered for (*login*) |
| `GET` | `/me/analytics` | Totals, registrations per day, per-event attendance (*login*) |
| `GET` | `/health` | Liveness check |

## Design notes

- **Capacity and double registration.** A unique index on `(event, user)` stops anyone registering twice, and the attendee count is updated with a single conditional update that only succeeds while there is room, so concurrent requests cannot oversell an event.
- **Request handling.** Event bodies are whitelisted field by field, so clients can't set the organizer or the attendee count. Ids are validated before they reach the database, and the search term is regex-escaped.
- **Types.** The client's API functions have explicit request and response types in `client/src/types`, so pages are checked against the shape the server actually sends. These types are written by hand and are not generated from the server.

## TypeScript and CI

The client was migrated from JavaScript to TypeScript one file at a time, with `strict` mode on from the first commit. The migration history is in the git log.

GitHub Actions runs on every push and pull request to `main`:

- **Client:** `npm ci`, `npm run typecheck`, `npm run build`
- **Server:** `npm ci`

## Known limitations

- Registering and cancelling update two collections (the attendance record, then the event's attendee count) without a transaction, so a crash between the two writes could leave the stored count out of step with the records.
- There are no automated tests yet.
- The server code is plain JavaScript.
- Email verification is written but disabled, so accounts are active immediately after signup.

# StoryPad

StoryPad is a full-stack social writing platform for creating, publishing, and reading serialized stories. Writers can manage chapters, publish selected content, upload cover images, and collaborate with invited editors or viewers in real time. Readers can discover published stories, leave comments and likes, and continue reading from their saved progress.

> **Project status:** Active development. The main product flows are implemented, while automated testing and conflict-safe collaborative editing are planned improvements.

## Why I built it

StoryPad explores the engineering challenges behind a collaborative publishing product: authentication, role-based authorization, nested document data, media uploads, real-time communication, and reader progress tracking. It is designed as a portfolio project that demonstrates both frontend and backend development.

## Main features

- Account registration and login with email or username
- JWT-based authentication and protected API routes
- Story and chapter creation with automatic saving
- Selective chapter publishing and completed-story status
- Public story discovery, categories, comments, views, and likes
- Personal reading library with chapter and scroll progress
- Cover-image uploads through Cloudinary
- Collaboration invitations with owner, editor, and viewer roles
- Live text, cursor, and presence events through Socket.IO
- Administration dashboard and content-import tools
- Responsive interface for desktop and mobile screens

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, React Router, Tailwind CSS, Framer Motion |
| Backend | Node.js, Express 5, Socket.IO |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens, bcrypt |
| Media | Cloudinary, Multer |
| Real-time client | Socket.IO Client |

## Architecture

```text
Browser / React client
        |
        | REST requests + JWT
        v
Express API --------------> MongoDB
        |
        | cover uploads
        v
    Cloudinary

Browser <---- Socket.IO ----> Story collaboration rooms
```

The repository is organized as a small monorepo:

```text
StoryPad/
|-- client/                  React application
|   |-- src/components/      Reusable UI and collaboration components
|   |-- src/pages/           Route-level screens
|   |-- src/layouts/         Shared application layout
|   `-- src/utils/           Authentication helpers
|-- server/                  Express application
|   `-- src/
|       |-- config/          Database, uploads, and Socket.IO setup
|       |-- middleware/      JWT authentication
|       |-- models/          Mongoose data models
|       |-- routes/          REST API routes
|       `-- utils/           Shared authorization helpers
`-- package.json             Root development scripts
```

## Authorization model

Story collaboration follows three roles:

- **Owner:** controls the story, invitations, publishing, and deletion.
- **Editor:** can edit story content but cannot perform owner-only actions.
- **Viewer:** can join the collaboration room but cannot edit content.

Permissions are checked on the server for REST requests and Socket.IO room access. UI restrictions are not treated as the security boundary.

## Local setup

### Requirements

- Node.js 18 or newer
- npm
- A MongoDB database
- A Cloudinary account for cover-image uploads

### 1. Clone and install

```bash
git clone https://github.com/floatbeyond/StoryPad.git
cd StoryPad
npm run setup
```

### 2. Configure the server

Copy `server/.env.example` to `server/.env` and replace the placeholder values:

```bash
cp server/.env.example server/.env
```

### 3. Configure the client

Copy `client/.env.example` to `client/.env`:

```bash
cp client/.env.example client/.env
```

The default development URLs expect the client at `http://localhost:5173` and the API at `http://localhost:5000`.

### 4. Start development

```bash
npm run dev
```

This starts the Vite client and Express server together.

## Useful commands

```bash
# Install root, client, and server dependencies
npm run setup

# Start both development servers
npm run dev

# Start one side only
npm run dev:client
npm run dev:server

# Create a production frontend build
npm run build --prefix client

# Start the backend without Nodemon
npm run start --prefix server
```

## Environment variables

Never commit real `.env` files or API credentials. The repository includes safe `.env.example` templates.

### Server

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | MongoDB connection string |
| `PORT` | Express server port |
| `NODE_ENV` | Runtime environment |
| `JWT_SECRET` | Secret used to sign and verify access tokens |
| `CLOUDINARY_CLOUD_NAME` | Cloudinary environment name |
| `CLOUDINARY_API_KEY` | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | Cloudinary server-side secret |
| `DEFAULT_COVER_URL` | Optional fallback cover URL |

### Client

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Public URL of the REST API |
| `VITE_SOCKET_URL` | Public URL of the Socket.IO server |

Cloudinary secrets belong only on the server. Variables prefixed with `VITE_` are exposed to browser code.

## Data model overview

- **User:** identity, encrypted password, application role, and collaboration settings.
- **Story:** metadata, author, collaborators, invitations, chapters, publishing state, views, and likes.
- **Chapter:** title, content, publication metadata, editing metadata, and comments.
- **ReadingProgress:** the last chapter and scroll position saved for one user and story.

## Current limitations and roadmap

- Add automated frontend, API, database, and Socket.IO tests.
- Replace full-text collaboration events with a conflict-safe model such as Yjs.
- Add explicit request-schema validation and rate limiting.
- Centralize frontend API requests and error handling.
- Add scalable presence storage for multi-server deployments.
- Improve pagination and query efficiency for larger datasets.

## Security notes

- Passwords are hashed with bcrypt.
- Protected endpoints require a valid JWT.
- Story mutations use server-side role checks.
- Uploads are limited by MIME type and file size before being sent to Cloudinary.
- Real credentials must remain in local or hosting-platform environment variables.

## Author

Developed by [floatbeyond](https://github.com/floatbeyond) as a full-stack portfolio project.

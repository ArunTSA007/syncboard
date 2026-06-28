# SyncBoard 🚀

A real-time collaborative Kanban board — lightweight Trello alternative built with the MERN stack and Socket.IO.

---

## Features

- **Authentication** — Register, login, JWT-protected routes
- **Boards** — Create, delete, color-coded boards
- **Columns** — Create, rename, delete columns
- **Cards** — Create, edit (title, description, label), delete cards
- **Drag & Drop** — Move cards between columns with @dnd-kit
- **Real-Time** — All changes broadcast instantly to everyone on the same board
- **Presence** — See who else is viewing the board live
- **Reconnection** — State resyncs automatically after network drop
- **Toasts** — User feedback for every action
- **Responsive** — Works on mobile and desktop

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), Tailwind CSS v4, React Router v6 |
| Real-Time | Socket.IO Client |
| HTTP Client | Axios |
| Drag & Drop | @dnd-kit/core + @dnd-kit/sortable |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| Real-Time | Socket.IO |
| Auth | JWT + bcryptjs |
| Validation | express-validator |

---

## Project Structure

```
syncboard/
├── server/
│   └── src/
│       ├── config/         # DB connection
│       ├── controllers/    # HTTP handlers
│       ├── middleware/     # Auth, validation
│       ├── models/         # Mongoose schemas
│       ├── routes/         # Express routes
│       ├── services/       # Business logic
│       ├── sockets/        # Socket.IO events
│       ├── utils/          # JWT, response helpers
│       ├── validators/     # Input validation rules
│       ├── app.js
│       └── server.js
└── client/
    └── src/
        ├── api/            # Axios instance
        ├── components/     # UI components
        ├── context/        # Auth + Board context
        ├── hooks/          # useSocket
        ├── pages/          # Login, Register, Dashboard, Board, 404
        ├── routes/         # ProtectedRoute
        ├── services/       # API service functions
        ├── App.jsx
        └── main.jsx
```

---

## Installation

### Prerequisites
- Node.js 18+
- MongoDB running locally (or MongoDB Atlas URI)
- Git

### 1. Clone the repo
```bash
git clone https://github.com/yourusername/syncboard.git
cd syncboard
```

### 2. Setup the server
```bash
cd server
npm install
cp .env.example .env
# Edit .env with your values
```

### 3. Setup the client
```bash
cd ../client
npm install
```

---

## Environment Variables

### Server (`server/.env`)

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/syncboard` |
| `JWT_SECRET` | Secret key for JWT signing | `your_secret_here` |
| `JWT_EXPIRES_IN` | Token expiry | `7d` |
| `CLIENT_URL` | Frontend URL for CORS | `http://localhost:5173` |

---

## Running Locally

### Start MongoDB
```bash
mongod
# or use MongoDB Atlas — paste your connection string in .env
```

### Start the server
```bash
cd server
npm run dev
# Runs on http://localhost:5000
```

### Start the client
```bash
cd client
npm run dev
# Runs on http://localhost:5173
```

### Verify
- API health: `GET http://localhost:5000/api/health`
- Open `http://localhost:5173` in two browser tabs to test real-time sync

---

## API Documentation

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | ❌ | Register new user |
| POST | `/api/auth/login` | ❌ | Login |
| GET | `/api/auth/me` | ✅ | Get current user |

### Boards
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/boards` | ✅ | Get all user boards |
| GET | `/api/boards/:id` | ✅ | Get board with columns & cards |
| POST | `/api/boards` | ✅ | Create board |
| PUT | `/api/boards/:id` | ✅ | Update board |
| DELETE | `/api/boards/:id` | ✅ | Delete board + all data |

### Columns
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/columns` | ✅ | Create column |
| PUT | `/api/columns/:id` | ✅ | Update column |
| DELETE | `/api/columns/:id` | ✅ | Delete column + cards |

### Cards
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/cards` | ✅ | Create card |
| PUT | `/api/cards/:id` | ✅ | Update card |
| PUT | `/api/cards/:id/move` | ✅ | Move card to column |
| DELETE | `/api/cards/:id` | ✅ | Delete card |

---

## Socket Events

### Client → Server
| Event | Payload | Description |
|---|---|---|
| `join-board` | `boardId` | Join a board room |
| `leave-board` | `boardId` | Leave a board room |
| `card-created` | `{ boardId, card }` | Notify card created |
| `card-updated` | `{ boardId, card }` | Notify card updated |
| `card-deleted` | `{ boardId, cardId, columnId }` | Notify card deleted |
| `card-moved` | `{ boardId, card, sourceColumnId, targetColumnId }` | Notify card moved |
| `column-created` | `{ boardId, column }` | Notify column created |
| `column-updated` | `{ boardId, column }` | Notify column updated |
| `column-deleted` | `{ boardId, columnId }` | Notify column deleted |

### Server → Client
| Event | Payload | Description |
|---|---|---|
| `active-users` | `User[]` | Current users on board (on join) |
| `user-joined` | `{ user, activeUsers }` | Someone joined |
| `user-left` | `{ user, activeUsers }` | Someone left |
| `card-created` | `{ card }` | New card |
| `card-updated` | `{ card }` | Card edited |
| `card-deleted` | `{ cardId }` | Card removed |
| `card-moved` | `{ card, sourceColumnId, targetColumnId }` | Card moved |
| `column-created` | `{ column }` | New column |
| `column-updated` | `{ column }` | Column renamed |
| `column-deleted` | `{ columnId }` | Column removed |

---

## Deployment

### Backend (Railway / Render)
1. Push to GitHub
2. Connect repo to Railway or Render
3. Set environment variables in dashboard
4. Deploy — it auto-detects Node.js

### Frontend (Vercel / Netlify)
1. Set `VITE_SERVER_URL` to your backend URL
2. Deploy the `client/` folder
3. Set build command: `npm run build`, output: `dist`

---

## Future Improvements

- [ ] Board member invitations
- [ ] Card due dates & assignees
- [ ] Activity log
- [ ] Card search & filtering
- [ ] Dark mode
- [ ] File attachments
- [ ] Email notifications
- [ ] Docker + docker-compose
- [ ] Test suite (Jest + Supertest + React Testing Library)
- [ ] Redis adapter for horizontal Socket.IO scaling

---

## License

MIT

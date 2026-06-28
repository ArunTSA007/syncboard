# SyncBoard — Architectural Decisions

## Why MongoDB?

**Decision:** Use MongoDB with Mongoose as the primary database.

**Reasoning:**
- Boards, columns, and cards have a naturally nested, document-oriented structure
- Schema flexibility allows rapid iteration during development
- Mongoose provides schema validation, middleware hooks, and strong JS ecosystem integration
- Horizontal scaling via sharding is simpler than with relational databases for this use case

**Trade-offs:**
- No native joins (compensated with Mongoose `populate`)
- Less strict data integrity guarantees than PostgreSQL
- Potential for inconsistency if delete cascades aren't handled manually (we handle this in services)

**Alternatives considered:** PostgreSQL (better for complex relational queries, but overkill for this domain)

---

## Why Socket.IO?

**Decision:** Use Socket.IO for real-time bidirectional communication.

**Reasoning:**
- Automatic fallback from WebSockets to long-polling for environments that block WebSockets
- Built-in room support maps perfectly to our "board rooms" model
- Built-in reconnection logic handles network drops
- Auth middleware support makes it easy to verify JWT on socket connect

**Trade-offs:**
- Heavier than raw WebSockets
- Stateful server (active users tracked in memory) — won't scale horizontally without a pub/sub adapter (e.g. Redis)

**Scaling path:** Add `@socket.io/redis-adapter` to share socket state across multiple server instances.

---

## Why JWT?

**Decision:** Stateless JWT authentication stored in localStorage.

**Reasoning:**
- Stateless — no session store required
- Works seamlessly with both HTTP API and Socket.IO auth
- Easy to decode on the frontend to read user info
- 7-day expiry balances security and UX

**Trade-offs:**
- Cannot be revoked before expiry without a token blacklist
- Stored in localStorage (XSS risk) vs HttpOnly cookies (CSRF risk). For production, prefer HttpOnly cookies.

**Future improvement:** Implement refresh token rotation with short-lived access tokens.

---

## Folder Structure

```
server/src/
  config/       — DB connection and external service config
  controllers/  — HTTP request handlers (thin, delegate to services)
  middleware/   — Auth, validation middleware
  models/       — Mongoose schemas
  routes/       — Express route definitions
  services/     — Business logic (the heart of the app)
  sockets/      — Socket.IO event handlers
  utils/        — JWT helpers, response formatters
  validators/   — express-validator rule sets
```

**Principle:** Controllers are thin. Services hold all business logic. This makes services independently testable without HTTP context.

---

## Frontend State Architecture

- **AuthContext** — global user session (token + user object)
- **BoardContext** — active board state (board, columns, cards, active users)
- **useSocket hook** — registers Socket.IO listeners and maps events to BoardContext mutations
- **Services layer** — all API calls isolated in `/services`, keeping components clean

---

## Drag & Drop: @dnd-kit

**Decision:** Use `@dnd-kit` over `react-beautiful-dnd`.

**Reasoning:**
- `react-beautiful-dnd` is in maintenance mode (no new features)
- `@dnd-kit` is actively maintained, performant, and React 18 compatible
- Fine-grained control over sensors, collision detection, and overlay rendering

---

## Scalability Considerations

| Concern | Current | Production Path |
|---|---|---|
| Socket state | In-memory Map | Redis adapter for horizontal scaling |
| Auth tokens | localStorage JWT | HttpOnly cookies + refresh tokens |
| Image uploads | Not implemented | AWS S3 or Cloudinary |
| DB reads | Direct queries | Add indexes + Redis caching for hot boards |
| Real-time at scale | Single server | Multiple instances + Redis pub/sub |

---

## Future Improvements

- [ ] Board member invitations via email
- [ ] Card due dates and assignees
- [ ] Activity log per board
- [ ] Card search and filtering
- [ ] Dark/light mode toggle
- [ ] Attachment support (file uploads)
- [ ] Notifications (email / in-app)
- [ ] Rate limiting on API routes
- [ ] Unit and integration tests (Jest + Supertest)
- [ ] Docker + docker-compose for local dev
- [ ] CI/CD pipeline (GitHub Actions)

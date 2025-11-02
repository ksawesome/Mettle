# Mettle Architecture Documentation

> **Collaborative Problem-Solving Platform** - Real-time pair programming for students

## Table of Contents

1. [System Overview](#system-overview)
2. [High-Level Architecture](#high-level-architecture)
3. [Technology Stack](#technology-stack)
4. [Server Architecture](#server-architecture)
5. [Client Architecture](#client-architecture)
6. [Data Flow](#data-flow)
7. [Real-Time Communication](#real-time-communication)
8. [Security Architecture](#security-architecture)
9. [Testing Strategy](#testing-strategy)

---

## System Overview

Mettle is a collaborative learning platform where students work together in real-time through structured pair programming sessions. Users take on Driver (writes code) or Navigator (guides strategy) roles while solving engineering problems together.

### Key Features

- **Real-time Collaboration**: Socket.IO for live synchronization
- **Role-Based Sessions**: Driver/Navigator pair programming pattern
- **Problem Management**: Structured questions with sub-questions
- **Session History**: Track past collaborations
- **Authentication**: JWT-based secure authentication

### User Flow

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│   Signup/   │ ──▶ │    Create    │ ──▶ │   Select    │ ──▶ │ Collaborate  │
│    Login    │     │   Session    │     │    Role     │     │  Real-time   │
└─────────────┘     └──────────────┘     └─────────────┘     └──────────────┘
```

---

## High-Level Architecture

Mettle uses a **monorepo structure** with three main components:

```
┌─────────────────────────────────────────────────────────────┐
│                         METTLE                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐   HTTP/WebSocket   ┌─────────────────┐  │
│  │              │ ◄─────────────────► │                 │  │
│  │    CLIENT    │                     │     SERVER      │  │
│  │              │                     │                 │  │
│  │  React SPA   │                     │  Express API    │  │
│  │  (FSD)       │                     │  (Layered)      │  │
│  │              │                     │                 │  │
│  └──────────────┘                     └────────┬────────┘  │
│                                                │            │
│                                         ┌──────▼────────┐  │
│                                         │               │  │
│                                         │   MongoDB     │  │
│                                         │   Database    │  │
│                                         │               │  │
│                                         └───────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐ │
│  │                E2E Tests (Playwright)                 │ │
│  └──────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Component Breakdown

| Component    | Technology            | Purpose                                       |
| ------------ | --------------------- | --------------------------------------------- |
| **Client**   | React 18, TypeScript  | Single Page Application with FSD architecture |
| **Server**   | Express, TypeScript   | RESTful API + Socket.IO server                |
| **Database** | MongoDB + Mongoose    | Document-based data persistence               |
| **Tests**    | Jest, RTL, Playwright | Unit, integration, and E2E testing            |

---

## Technology Stack

### Server Stack

```yaml
Core:
  - Node.js 18+
  - Express 4.x
  - TypeScript 5.x

API & Validation:
  - Zod (schema validation)
  - express-async-errors (error handling)

Real-time:
  - Socket.IO 4.x (WebSocket communication)

Authentication:
  - JWT (JSON Web Tokens)
  - bcrypt (password hashing)

Database:
  - MongoDB 6.x
  - Mongoose 8.x (ODM)

Dependency Injection:
  - tsyringe (IoC container)
  - reflect-metadata

Testing:
  - Jest 30.x
  - Supertest 7.x
  - MongoDB Memory Server
```

### Client Stack

```yaml
Core:
  - React 18.x
  - TypeScript
  - React Router 6.x

State Management:
  - React Query (server state)
  - Zustand (client state)

API Communication:
  - Axios (HTTP client)
  - Socket.IO Client (WebSocket)

Styling:
  - CSS Modules
  - Tailwind CSS (optional)

Testing:
  - Jest
  - React Testing Library
  - MSW (Mock Service Worker)
```

### DevOps & Tooling

```yaml
Containerization:
  - Docker
  - Docker Compose

E2E Testing:
  - Playwright (multi-browser)

Code Quality:
  - ESLint
  - Prettier
  - Husky (git hooks)

CI/CD:
  - GitHub Actions (ready)
```

---

## Server Architecture

### Layered Architecture Pattern

The server follows a **strict layered architecture** with dependency injection:

```
┌─────────────────────────────────────────────────┐
│              HTTP REQUEST                       │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  ROUTES LAYER                                   │
│  - Express routes                               │
│  - Middleware attachment                        │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  VALIDATION LAYER                               │
│  - Zod schema validation                        │
│  - Request sanitization                         │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  CONTROLLER LAYER                               │
│  - Parse req/res objects                        │
│  - Call service methods                         │
│  - Format responses                             │
│  - Never contains business logic               │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  SERVICE LAYER                                  │
│  - Business logic                               │
│  - Orchestration                                │
│  - No req/res access                            │
│  - Pure TypeScript classes                      │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  REPOSITORY LAYER                               │
│  - Database operations only                     │
│  - Mongoose model interaction                   │
│  - Returns plain objects                        │
└────────────────┬────────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────────┐
│  DATABASE (MongoDB)                             │
└─────────────────────────────────────────────────┘
```

### Directory Structure

```
server/src/
├── api/                          # Feature modules (colocated)
│   ├── auth/
│   │   ├── auth.controller.ts    # HTTP layer
│   │   ├── auth.service.ts       # Business logic
│   │   ├── auth.repository.ts    # Data access
│   │   ├── auth.routes.ts        # Express routes
│   │   ├── auth.validation.ts    # Zod schemas
│   │   ├── auth.types.ts         # TypeScript types
│   │   └── __tests__/            # Unit tests
│   ├── session/                  # Session module
│   ├── questions/                # Questions module
│   └── answers/                  # Answers module
│
├── core/                         # Application-wide utilities
│   ├── config/
│   │   └── database.ts           # MongoDB connection
│   ├── middleware/
│   │   ├── auth.middleware.ts    # JWT verification
│   │   ├── error.middleware.ts   # Global error handler
│   │   └── validation.middleware.ts
│   ├── models/                   # Mongoose schemas
│   │   ├── userSchema.ts
│   │   ├── sessionSchema.ts
│   │   └── questionSchema.ts
│   └── utils/
│       ├── logger.ts
│       └── ApiError.ts
│
├── sockets/                      # Socket.IO handlers
│   ├── session.ts                # Session room events
│   └── socketInit.ts             # Socket initialization
│
├── test-utils/                   # Shared test utilities
├── app.ts                        # Express app setup
└── index.ts                      # Server entry point
```

### Key Design Principles

1. **Dependency Injection**: All services/repositories use `@injectable()` decorator
2. **Single Responsibility**: Each file has one clear purpose
3. **No Cross-Layer Access**: Controllers never touch DB, repositories never have business logic
4. **Error Handling**: Services throw `ApiError`, caught by global middleware
5. **Type Safety**: Full TypeScript with strict mode enabled

---

## Client Architecture

### Feature-Sliced Design (FSD)

The client follows **Feature-Sliced Design** for scalability and maintainability:

```
┌──────────────────────────────────────────────────┐
│                 APP LAYER                        │
│  - Providers (React Query, Auth)                 │
│  - Global initialization                         │
└────────────────┬─────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────┐
│              PAGES LAYER                         │
│  - Route components                              │
│  - Compose features/entities                     │
└────────────────┬─────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────┐
│            FEATURES LAYER                        │
│  - User interactions (forms, actions)            │
│  - Business features                             │
└────────────────┬─────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────┐
│            ENTITIES LAYER                        │
│  - Business entities (user, session)             │
│  - Data models + UI                              │
└────────────────┬─────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────────┐
│             SHARED LAYER                         │
│  - Generic utilities                             │
│  - Component library                             │
│  - API client                                    │
└──────────────────────────────────────────────────┘
```

### Directory Structure

```
client/src/
├── app/
│   ├── providers/
│   │   ├── ReactQueryProvider.js
│   │   └── AuthProvider.js
│   └── App.js                    # Root component
│
├── pages/                        # Route-bound components
│   ├── home-page/
│   ├── login-page/
│   ├── signup-page/
│   └── roles-page/
│
├── features/                     # User interactions
│   ├── auth-by-credentials/
│   │   ├── ui/                   # Login/Signup forms
│   │   └── model/                # useMutation hooks
│   ├── create-session/
│   ├── join-session/
│   └── select-role/
│
├── entities/                     # Business data
│   ├── user/
│   │   ├── ui/                   # UserAvatar component
│   │   └── model/                # useAuthStore (Zustand)
│   ├── session/
│   │   ├── ui/                   # SessionCard
│   │   └── model/                # useSessionStore
│   └── question/
│       └── model/
│
└── shared/
    ├── api/                      # HTTP client
    │   ├── client.js             # Axios instance
    │   └── socket.js             # Socket.IO client
    ├── hooks/                    # Reusable hooks
    ├── lib/                      # Utilities
    └── ui/                       # Component library
        ├── Button/
        ├── Input/
        └── Modal/
```

### State Management Strategy

#### Server State (React Query)

```javascript
// Fetching data
const { data, isLoading } = useQuery({
  queryKey: ['session', sessionId],
  queryFn: () => sessionApi.getDetails(sessionId),
});

// Mutations
const { mutate } = useMutation({
  mutationFn: sessionApi.create,
  onSuccess: () => {
    queryClient.invalidateQueries(['sessions']);
  },
});
```

#### Client State (Zustand)

```javascript
// Auth store
const useAuthStore = create((set) => ({
  user: null,
  token: null,
  login: (userData) => set({ user: userData }),
  logout: () => set({ user: null, token: null }),
}));

// Session store
const useSessionStore = create((set) => ({
  currentSession: null,
  role: null,
  setRole: (role) => set({ role }),
}));
```

---

## Data Flow

### Authentication Flow

```
┌──────────┐         ┌────────────┐         ┌──────────┐
│  Client  │         │   Server   │         │ Database │
└─────┬────┘         └──────┬─────┘         └────┬─────┘
      │                     │                     │
      │  POST /signup       │                     │
      │  {email, password}  │                     │
      ├────────────────────►│                     │
      │                     │                     │
      │                     │  Hash password      │
      │                     │  Create user        │
      │                     ├────────────────────►│
      │                     │                     │
      │                     │  User document      │
      │                     │◄────────────────────┤
      │                     │                     │
      │                     │  Generate JWT       │
      │                     │  (7 day expiry)     │
      │                     │                     │
      │  201 Created        │                     │
      │  {token, userId}    │                     │
      │◄────────────────────┤                     │
      │                     │                     │
      │  Store in Zustand   │                     │
      │  Attach to axios    │                     │
      │                     │                     │
```

### Session Creation Flow

```
┌──────────┐         ┌────────────┐         ┌──────────┐
│  Client  │         │   Server   │         │ Database │
└─────┬────┘         └──────┬─────┘         └────┬─────┘
      │                     │                     │
      │  POST /session/create                    │
      │  Authorization: Bearer <token>           │
      │  {sessionName, problem}                  │
      ├────────────────────►│                     │
      │                     │                     │
      │                     │  Verify JWT         │
      │                     │                     │
      │                     │  Check duplicate    │
      │                     ├────────────────────►│
      │                     │                     │
      │                     │  No conflict        │
      │                     │◄────────────────────┤
      │                     │                     │
      │                     │  Create session     │
      │                     │  Create details     │
      │                     ├────────────────────►│
      │                     │                     │
      │  200 OK             │                     │
      │  {sessionId, ...}   │                     │
      │◄────────────────────┤                     │
      │                     │                     │
      │  Navigate to        │                     │
      │  /:sessionId/roles  │                     │
      │                     │                     │
```

### Real-Time Collaboration Flow

```
┌────────────┐         ┌────────────┐         ┌────────────┐
│  Driver    │         │   Server   │         │ Navigator  │
│  (Client)  │         │  (Socket)  │         │  (Client)  │
└──────┬─────┘         └──────┬─────┘         └──────┬─────┘
       │                      │                       │
       │  Socket connect      │                       │
       ├─────────────────────►│                       │
       │                      │                       │
       │  emit('join')        │                       │
       │  {sessionId, userId} │                       │
       ├─────────────────────►│                       │
       │                      │                       │
       │                      │  socket.join(room)    │
       │                      │  Update DB            │
       │                      │                       │
       │                      │  Socket connect       │
       │                      │◄──────────────────────┤
       │                      │                       │
       │                      │  emit('join')         │
       │                      │◄──────────────────────┤
       │                      │                       │
       │  on('partner-joined')│                       │
       │◄─────────────────────┤                       │
       │                      │  on('partner-joined') │
       │                      ├──────────────────────►│
       │                      │                       │
       │  emit('notepad-type')│                       │
       │  {content}           │                       │
       ├─────────────────────►│                       │
       │                      │                       │
       │                      │  broadcast to room    │
       │                      │  on('notepad-type')   │
       │                      ├──────────────────────►│
       │                      │                       │
```

---

## Real-Time Communication

### Socket.IO Architecture

**Namespace**: `/session`

**Events**:

| Event          | Direction       | Purpose                |
| -------------- | --------------- | ---------------------- |
| `join`         | Client → Server | Join session room      |
| `forward`      | Client → Server | Send action to partner |
| `role-switch`  | Client → Server | Swap Driver/Navigator  |
| `exit-session` | Client → Server | Leave session          |
| `notepad-type` | Client → Server | Sync notepad changes   |
| `state-change` | Bidirectional   | Problem state updates  |

**Room Pattern**:

- Each session creates a Socket.IO room: `session-${sessionId}`
- Users join room on connect, leave on disconnect
- Server validates JWT before allowing room join
- Broadcast events within room only

**Connection Lifecycle**:

```javascript
// Client side
import { sessionSocket } from './services/socket';

// Manual connection AFTER REST validation
if (validSession) {
  sessionSocket.connect();
  sessionSocket.emit('join', { sessionId, userId });
}

// Cleanup
useEffect(() => {
  return () => sessionSocket.disconnect();
}, []);
```

**Server-side validation**:

```typescript
socket.on('join', async ({ sessionId, userId }) => {
  // Validate session exists
  const session = await sessionService.getSession(sessionId);

  // Join room
  socket.join(`session-${sessionId}`);

  // Update online status
  await sessionService.setOnlineStatus(sessionId, userId, true);

  // Notify partner
  socket.to(`session-${sessionId}`).emit('partner-joined', { userId });
});
```

---

## Security Architecture

### Authentication

**JWT Strategy**:

- Token generated on signup/login
- 7-day expiration
- Stored in Zustand store + localStorage
- Attached to all requests via axios interceptor

**Password Security**:

- bcrypt hashing with salt rounds = 10
- Plain passwords never stored
- Password validation via Zod schemas

### Authorization

**Middleware Chain**:

```typescript
// Route protection
router.post(
  '/session/create',
  isAuth, // Verify JWT, attach req.user
  isStudent, // Check user.designation === 'student'
  controller.create
);
```

**Role-Based Access**:

- `isAuth`: JWT validation
- `isStudent`: Student-only routes
- `isTeacher`: Teacher-only routes (future)

### API Security

**Request Validation**:

```typescript
// All requests validated with Zod
const signupSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  designation: z.enum(['student', 'teacher']),
});
```

**Error Handling**:

- Never expose internal errors to client
- Generic error messages for security issues
- Detailed logging server-side only

**CORS Configuration**:

```javascript
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);
```

---

## Testing Strategy

### Testing Pyramid

```
        ┌──────────────────┐
        │   E2E Tests      │  ← Playwright (20+ tests)
        │   (Playwright)   │    Full user journeys
        └────────┬─────────┘
                 │
        ┌────────▼─────────┐
        │ Integration      │  ← Jest + Supertest
        │ Tests            │    API endpoints
        └────────┬─────────┘
                 │
     ┌───────────▼──────────┐
     │  Unit Tests          │  ← Jest (110+ tests)
     │  (Server + Client)   │    Services, components
     └──────────────────────┘
```

### Test Coverage by Layer

#### Server Tests (Jest)

**Unit Tests** (30 tests):

- Service layer: Business logic isolation
- Repository layer: Database operations (mocked)
- Utilities: Pure functions

**Integration Tests** (Controller tests):

- Full HTTP request/response cycle
- Database interaction via mongodb-memory-server
- Authentication flow validation

#### Client Tests (Jest + RTL)

**Component Tests** (80 tests):

- UI rendering with different props/states
- User interactions (clicks, form inputs)
- State management (Zustand stores)
- API calls (mocked with MSW)

#### E2E Tests (Playwright)

**Full Journey Tests** (20+ tests):

- Authentication: Signup → Login → Logout
- Session Management: Create → Join → Select Role
- Error Handling: 401, 409, validation errors
- Navigation: FSD route testing
- Multi-browser: Chromium, Firefox, WebKit

### Test Utilities

**Server**:

```typescript
// mockFactories.ts
export const createMockUser = (overrides = {}) => ({ ... });
export const createMockSession = (overrides = {}) => ({ ... });

// testHelpers.ts
export const setupTestDb = async () => { ... };
export const createAuthToken = (userId) => { ... };
```

**Client**:

```javascript
// render.js
export const renderWithProviders = (ui, options) => { ... };

// mockFactories.js
export const createMockUser = (overrides) => ({ ... });

// testHelpers.js
export const typeIntoInput = (element, value) => { ... };
```

---

## Deployment Architecture

### Docker Compose Setup

```yaml
services:
  mongo:
    image: mongo:6
    ports: ['27017:27017']

  server:
    build: ./server
    ports: ['5000:5000']
    depends_on: [mongo]
    environment:
      - MONGODB_URL=mongodb://mongo:27017/mettle

  client:
    build: ./client
    ports: ['3000:3000']
    depends_on: [server]
    environment:
      - REACT_APP_API_URL=http://localhost:5000
```

### Environment Variables

**Server** (`.env.local`):

```bash
MONGODB_URL=mongodb://...
PORT=5000
JWT_SECRET=your-secret
NODE_ENV=production
```

**Client** (`.env.local`):

```bash
REACT_APP_API_URL=http://localhost:5000
```

---

## Performance Considerations

### Server Optimizations

- **Middleware caching**: JWT verification cached per request
- **Database indexing**: Indexed fields for queries (email, sessionId)
- **Connection pooling**: MongoDB connection reuse
- **Async error handling**: Non-blocking error processing

### Client Optimizations

- **Code splitting**: Route-based lazy loading
- **React Query caching**: Automatic request deduplication
- **Optimistic updates**: Immediate UI feedback
- **Socket connection management**: Manual connect/disconnect

---

## Migration Path

The refactoring was executed in phases:

1. **Phase 1-2**: Server layered architecture + DI
2. **Phase 3-4**: Client FSD structure + state management
3. **Phase 5A-C**: Complete test coverage (unit → integration → E2E)
4. **Phase 6**: Documentation (this document)

**Backward Compatibility**:

- Old routes (`/login`, `/signup`) still work
- Gradual migration to new `/api/*` endpoints
- No breaking changes for existing clients

---

## Future Enhancements

### Planned Features

- [ ] Teacher dashboard for session monitoring
- [ ] Advanced problem types (coding challenges)
- [ ] Session recording/playback
- [ ] Real-time video/audio integration
- [ ] Performance analytics
- [ ] Accessibility improvements (WCAG 2.1 AA)

### Technical Debt

- [ ] API documentation with Swagger/OpenAPI
- [ ] Rate limiting middleware
- [ ] Request logging middleware
- [ ] Database migration system
- [ ] Monitoring and observability (Prometheus/Grafana)

---

## Resources

### Documentation

- [Testing Guide](../docs/guides/TESTING-QUICK-REFERENCE.md)
- [API Reference](./API-REFERENCE.md) _(to be created)_
- [Socket Events](../server/sockets/SOCKET.md)
- [E2E Testing](../e2e/README.md)

### Architecture Patterns

- **Layered Architecture**: [Martin Fowler - P of EAA](https://martinfowler.com/eaaCatalog/serviceLayer.html)
- **Feature-Sliced Design**: [feature-sliced.design](https://feature-sliced.design/)
- **Dependency Injection**: [InversifyJS Docs](https://inversify.io/)

### Tools

- [TypeScript](https://www.typescriptlang.org/)
- [React Query](https://tanstack.com/query/latest)
- [Zustand](https://zustand-demo.pmnd.rs/)
- [Socket.IO](https://socket.io/docs/v4/)
- [Playwright](https://playwright.dev/)

---

**Last Updated**: November 2025  
**Version**: 2.0 (Post-refactor)  
**Status**: Production-ready architecture

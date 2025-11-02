# Mettle

> **Collaborative Problem-Solving Platform** for students to work together in real-time through structured pair programming sessions

[![Tests](https://img.shields.io/badge/tests-passing-brightgreen)]()
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)]()
[![React](https://img.shields.io/badge/React-18.x-61dafb)]()
[![Node](https://img.shields.io/badge/Node-18+-green)]()

## 🎯 Overview

Mettle enables students to collaborate in real-time through **Driver/Navigator pair programming** sessions. Users work together solving engineering problems with live synchronization via Socket.IO.

### Key Features

- ✅ **Real-time Collaboration**: WebSocket-powered live sessions
- ✅ **Role-Based Learning**: Driver (writes code) / Navigator (guides strategy)
- ✅ **Structured Problems**: Curated engineering questions with sub-questions
- ✅ **Session History**: Track past collaborations and progress
- ✅ **Secure Authentication**: JWT-based auth with bcrypt password hashing

### Tech Stack

- **Backend**: Node.js, Express, TypeScript, MongoDB (layered architecture + DI)
- **Frontend**: React 18, TypeScript, React Query, Zustand (Feature-Sliced Design)
- **Real-time**: Socket.IO
- **Testing**: Jest, React Testing Library, Playwright (110+ tests)

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Docker** & Docker Compose (for containerized setup)
- **MongoDB** (or use Docker setup)

### Option 1: Docker Setup (Recommended)

```bash
# Clone repository
git clone https://github.com/ksawesome/Mettle.git
cd Mettle

# Build and start all services (MongoDB + Server + Client)
npm run setup:docker
```

This will:

- Build Docker images for client and server
- Start MongoDB container
- Configure networking
- Launch the app at `http://localhost:3000`

### Option 2: Local Development

```bash
# Install all dependencies and compile TypeScript
npm run setup:dev

# Terminal 1: Start server
npm run serve:server

# Terminal 2: Start client
npm run serve:client
```

- **Client**: `http://localhost:3000`
- **Server**: `http://localhost:5000`

---

## ⚙️ Environment Configuration

Create `.env.local` files in both directories:

### `server/.env.local`

```bash
# MongoDB connection
MONGODB_URL="mongodb+srv://<username>:<password>@cluster0.zzpjqzz.mongodb.net/mettle"
MONGODB_URL_DOCKER="mongodb://root:secret@mongo:27017/mettle?authSource=admin"

# Server configuration
PORT=5000
NODE_ENV=development

# JWT secret (change in production!)
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
```

### `client/.env.local`

```bash
# API endpoint
REACT_APP_API_URL="http://localhost:5000"
```

---

## 📁 Project Structure

```
Mettle/
├── client/               # React SPA (Feature-Sliced Design)
│   ├── src/
│   │   ├── app/          # Providers, global setup
│   │   ├── pages/        # Route components
│   │   ├── features/     # User interactions (forms, actions)
│   │   ├── entities/     # Business entities (user, session)
│   │   └── shared/       # Reusable utilities, UI components
│   └── package.json
│
├── server/               # Express API (Layered Architecture)
│   ├── src/
│   │   ├── api/          # Feature modules (auth, session, questions)
│   │   │   └── auth/
│   │   │       ├── auth.controller.ts
│   │   │       ├── auth.service.ts
│   │   │       ├── auth.repository.ts
│   │   │       ├── auth.routes.ts
│   │   │       └── __tests__/
│   │   ├── core/         # Config, middleware, models
│   │   ├── sockets/      # Socket.IO handlers
│   │   └── app.ts
│   └── package.json
│
├── e2e/                  # Playwright end-to-end tests
├── docs/                 # Architecture and API documentation
└── docker-compose.yml    # Container orchestration
```

---

## 🏗️ Architecture

Mettle uses modern, production-ready architectural patterns:

### Server: Layered Architecture + Dependency Injection

```
HTTP Request → Routes → Validation → Controller → Service → Repository → Database
```

- **Controllers**: Thin HTTP layer (parse req/res)
- **Services**: Business logic (pure TypeScript classes)
- **Repositories**: Data access (only layer touching Mongoose)
- **DI with tsyringe**: Testable, decoupled components

### Client: Feature-Sliced Design (FSD)

```
app/ → pages/ → features/ → entities/ → shared/
```

- **State Management**: React Query (server state) + Zustand (client state)
- **Routing**: React Router 6 with protected routes
- **Real-time**: Socket.IO client with manual connection lifecycle

### Key Design Principles

1. **Separation of Concerns**: Strict layer boundaries
2. **Single Responsibility**: Every file has one clear purpose
3. **Type Safety**: Full TypeScript with strict mode
4. **Testability**: 110+ unit/integration/E2E tests (all passing)

📖 **Read More**: [Architecture Documentation](./docs/ARCHITECTURE.md)

---

## 🧪 Testing

Mettle has comprehensive test coverage across all layers:

### Run All Tests

```bash
# Unit + Integration tests (110 tests)
npm test

# Server tests only (30 tests)
npm run test:server

# Client tests only (80 tests)
npm run test:client

# E2E tests (20+ tests, 3 browsers)
npm run test:e2e
```

### Testing Breakdown

| Layer           | Framework        | Tests | Coverage                                   |
| --------------- | ---------------- | ----- | ------------------------------------------ |
| **Server Unit** | Jest + Supertest | 30    | Services, repositories, controllers        |
| **Client Unit** | Jest + RTL       | 80    | Components, hooks, stores                  |
| **E2E**         | Playwright       | 20+   | Full user journeys (auth, sessions, roles) |

### E2E Testing

```bash
# Run E2E tests
npx playwright test

# Interactive UI mode
npx playwright test --ui

# Debug mode
npx playwright test --debug

# Specific browser
npx playwright test --project=chromium
```

📖 **Read More**: [Testing Guide](./docs/guides/TESTING-QUICK-REFERENCE.md) | [E2E Guide](./e2e/README.md)

---

## 📚 Documentation

| Document                                                  | Description                                         |
| --------------------------------------------------------- | --------------------------------------------------- |
| [Architecture Overview](./docs/ARCHITECTURE.md)           | Complete system architecture, tech stack, data flow |
| [API Reference](./docs/API-REFERENCE.md)                  | REST API endpoints with examples                    |
| [Testing Guide](./docs/guides/TESTING-QUICK-REFERENCE.md) | Testing patterns and utilities                      |
| [Socket Events](./server/sockets/SOCKET.md)               | WebSocket event documentation                       |
| [Refactoring Guide](./docs/REFACTORING_GUIDE.md)          | Migration roadmap (Phases 1-6)                      |

---

## 🔑 API Endpoints

### Authentication

```http
POST /api/auth/signup     # Register new user (returns JWT)
POST /api/auth/login      # Login (returns JWT)
```

### Sessions

```http
POST /api/session/create        # Create new session (authenticated)
GET  /api/session/join/:id      # Join existing session
GET  /api/session/history       # Get user's session history
GET  /api/session/details/:id   # Get session details
```

### Questions

```http
GET /api/question/:id           # Get specific question
GET /api/question/all           # Get all questions (paginated)
```

### Answers

```http
POST /api/answer/submit             # Submit answer to sub-question
GET  /api/answer/session/:sessionId # Get all session answers
```

📖 **Full API Docs**: [API Reference](./docs/API-REFERENCE.md)

---

## 🔌 WebSocket Events

**Namespace**: `/session`

| Event          | Direction        | Purpose                        |
| -------------- | ---------------- | ------------------------------ |
| `join`         | Client → Server  | Join session room              |
| `forward`      | Client → Server  | Send action to partner         |
| `role-switch`  | Client → Server  | Swap Driver/Navigator roles    |
| `exit-session` | Client → Server  | Leave session                  |
| `notepad-type` | Client ↔ Server | Real-time text synchronization |
| `state-change` | Bidirectional    | Problem state updates          |

📖 **Full Socket Docs**: [SOCKET.md](./server/sockets/SOCKET.md)

---

## 🛠️ Development Workflow

### Running Development Servers

```bash
# Server with hot reload
cd server
npm run dev

# Client with hot reload
cd client
npm start

# Watch TypeScript compilation
cd server
npm run watch
```

### Code Quality

```bash
# Lint code
npm run lint

# Format code with Prettier
npm run format

# Type check
npm run type-check
```

### Database Operations

```bash
# Seed database with test data
cd server
npm run seed

# Connect to MongoDB (Docker)
docker exec -it mettle-mongo mongo -u root -p secret
```

---

## 📦 Scripts Reference

### Root Scripts

| Command                | Description                       |
| ---------------------- | --------------------------------- |
| `npm run setup:docker` | Build and start Docker containers |
| `npm run setup:dev`    | Install deps + compile TypeScript |
| `npm test`             | Run all tests (server + client)   |
| `npm run test:e2e`     | Run Playwright E2E tests          |

### Server Scripts (`server/`)

| Command           | Description                     |
| ----------------- | ------------------------------- |
| `npm run dev`     | Start with nodemon (hot reload) |
| `npm start`       | Start compiled server           |
| `npm run compile` | Compile TypeScript              |
| `npm test`        | Run Jest tests                  |
| `npm run seed`    | Seed database with test data    |

### Client Scripts (`client/`)

| Command         | Description              |
| --------------- | ------------------------ |
| `npm start`     | Start development server |
| `npm run build` | Production build         |
| `npm test`      | Run Jest + RTL tests     |

---

## 🐳 Docker Commands

```bash
# Start all services
docker-compose up -d

# Stop all services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild images
docker-compose up --build

# Access MongoDB shell
docker exec -it mettle-mongo mongo
```

---

## 🚧 Roadmap

### Completed ✅

- [x] Layered backend architecture (Controller → Service → Repository)
- [x] Feature-Sliced Design client architecture
- [x] Dependency Injection with tsyringe
- [x] Complete test coverage (110+ tests)
- [x] E2E testing with Playwright
- [x] Real-time collaboration via Socket.IO
- [x] JWT authentication

### Planned 🎯

- [ ] Teacher dashboard for session monitoring
- [ ] Advanced problem types (coding challenges with test runners)
- [ ] Session recording/playback
- [ ] Video/audio integration
- [ ] Performance analytics dashboard
- [ ] API documentation with Swagger/OpenAPI
- [ ] Rate limiting middleware
- [ ] Accessibility improvements (WCAG 2.1 AA)

---

## 🤝 Contributing

We welcome contributions! Please follow these guidelines:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** changes: `git commit -m 'Add amazing feature'`
4. **Push** to branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Development Guidelines

- Write tests for new features (maintain >80% coverage)
- Follow TypeScript strict mode
- Use Prettier for formatting (runs on pre-commit hook)
- Update documentation for API changes

---

## 📄 License

This project is licensed under the MIT License - see [LICENSE](./LICENSE) file for details.

---

## 👥 Authors

- **Kshitij Singh** - [@ksawesome](https://github.com/ksawesome)

---

## 🙏 Acknowledgments

- **Feature-Sliced Design**: [feature-sliced.design](https://feature-sliced.design/)
- **Layered Architecture**: Martin Fowler's [P of EAA](https://martinfowler.com/eaaCatalog/serviceLayer.html)
- **React Query**: [TanStack Query](https://tanstack.com/query/latest)
- **Socket.IO**: [socket.io](https://socket.io/)

---

## 📞 Support

- 📧 **Email**: support@mettle.example.com
- 🐛 **Issues**: [GitHub Issues](https://github.com/ksawesome/Mettle/issues)
- 📖 **Docs**: [Documentation](./docs/)

---

**Built with ❤️ for collaborative learning**

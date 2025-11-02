# Development Workflow Guide

> **Complete guide** for developing, testing, and deploying Mettle

## Table of Contents

1. [Getting Started](#getting-started)
2. [Development Environment](#development-environment)
3. [Code Organization](#code-organization)
4. [Making Changes](#making-changes)
5. [Testing Workflow](#testing-workflow)
6. [Git Workflow](#git-workflow)
7. [Code Review](#code-review)
8. [Deployment](#deployment)
9. [Troubleshooting](#troubleshooting)

---

## Getting Started

### Prerequisites

Install these tools before starting:

```bash
# Node.js 18+
node --version  # Should be v18 or higher

# npm (comes with Node)
npm --version

# Docker (optional, for containerized development)
docker --version
docker-compose --version

# Git
git --version
```

### Initial Setup

```bash
# Clone repository
git clone https://github.com/ksawesome/Mettle.git
cd Mettle

# Install all dependencies
npm run setup:dev

# Create environment files
cp server/.env.example server/.env.local
cp client/.env.example client/.env.local

# Edit .env.local files with your credentials
```

### Verify Installation

```bash
# Run tests to verify setup
npm test

# Start development servers
npm run serve:server  # Terminal 1
npm run serve:client  # Terminal 2
```

---

## Development Environment

### Recommended Tools

**Code Editor**:

- **VS Code** (recommended)
  - Extensions: ESLint, Prettier, TypeScript, Jest Runner

**Database Tools**:

- **MongoDB Compass** (GUI for MongoDB)
- **Studio 3T** (alternative)

**API Testing**:

- **Postman** or **Insomnia**
- **Thunder Client** (VS Code extension)

**Browser Tools**:

- **React DevTools**
- **Redux DevTools** (for Zustand)

### VS Code Configuration

Create `.vscode/settings.json`:

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "typescript.tsdk": "node_modules/typescript/lib",
  "jest.autoRun": "off"
}
```

### Recommended VS Code Extensions

```json
{
  "recommendations": [
    "dbaeumer.vscode-eslint",
    "esbenp.prettier-vscode",
    "firsttris.vscode-jest-runner",
    "mongodb.mongodb-vscode",
    "ms-playwright.playwright"
  ]
}
```

---

## Code Organization

### Server Structure (Layered Architecture)

```
server/src/api/[feature]/
├── [feature].controller.ts   # HTTP layer
├── [feature].service.ts      # Business logic
├── [feature].repository.ts   # Data access
├── [feature].routes.ts       # Express routes
├── [feature].validation.ts   # Zod schemas
├── [feature].types.ts        # TypeScript types
└── __tests__/                # Unit tests
```

**Example: Adding a new "Comments" feature**

```typescript
// comments.types.ts
export interface CreateCommentDTO {
  sessionId: string;
  userId: string;
  content: string;
}

// comments.validation.ts
import { z } from 'zod';
export const createCommentSchema = z.object({
  sessionId: z.string().min(1),
  content: z.string().min(1).max(500),
});

// comments.repository.ts
import { injectable } from 'tsyringe';
@injectable()
export class CommentRepository {
  async create(data: CreateCommentDTO) {
    return await Comment.create(data);
  }
}

// comments.service.ts
import { injectable, inject } from 'tsyringe';
@injectable()
export class CommentService {
  constructor(@inject('CommentRepository') private repo: CommentRepository) {}

  async createComment(data: CreateCommentDTO) {
    // Business logic here
    return await this.repo.create(data);
  }
}

// comments.controller.ts
import { injectable, inject } from 'tsyringe';
@injectable()
export class CommentController {
  constructor(@inject('CommentService') private service: CommentService) {}

  async create(req: Request, res: Response) {
    const data = req.body;
    const comment = await this.service.createComment(data);
    res.status(201).json(comment);
  }
}

// comments.routes.ts
import { Router } from 'express';
import { container } from 'tsyringe';
import { isAuth } from '../core/middleware/auth.middleware';

const router = Router();
const controller = container.resolve(CommentController);

router.post('/comments', isAuth, controller.create.bind(controller));

export default router;
```

### Client Structure (FSD)

```
client/src/[layer]/[slice]/
├── ui/         # Components
├── model/      # State, hooks
├── api/        # API calls
└── lib/        # Utilities
```

**Example: Adding a "Comment" feature**

```javascript
// entities/comment/model/useComments.js
import { useQuery } from '@tanstack/react-query';
import { commentApi } from '../api/commentApi';

export const useComments = (sessionId) => {
  return useQuery({
    queryKey: ['comments', sessionId],
    queryFn: () => commentApi.getComments(sessionId),
  });
};

// entities/comment/ui/CommentCard.jsx
export const CommentCard = ({ comment }) => {
  return (
    <div className="comment-card">
      <p>{comment.content}</p>
      <span>{comment.author.name}</span>
    </div>
  );
};

// features/add-comment/ui/AddCommentForm.jsx
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { commentApi } from '@/entities/comment';

export const AddCommentForm = ({ sessionId }) => {
  const queryClient = useQueryClient();

  const { mutate } = useMutation({
    mutationFn: commentApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries(['comments', sessionId]);
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate({ sessionId, content: e.target.content.value });
  };

  return <form onSubmit={handleSubmit}>...</form>;
};

// pages/session-page/SessionPage.jsx
import { AddCommentForm } from '@/features/add-comment';
import { CommentCard } from '@/entities/comment';

export const SessionPage = () => {
  const { data: comments } = useComments(sessionId);

  return (
    <div>
      {comments?.map((comment) => (
        <CommentCard key={comment.id} comment={comment} />
      ))}
      <AddCommentForm sessionId={sessionId} />
    </div>
  );
};
```

---

## Making Changes

### Step-by-Step Workflow

#### 1. Create Feature Branch

```bash
# Update main branch
git checkout main
git pull origin main

# Create feature branch
git checkout -b feature/add-comments-feature
```

#### 2. Server Changes

```bash
cd server

# If adding new dependencies
npm install zod express-validator

# Compile TypeScript as you work
npm run watch  # Watches for changes
```

**Development Cycle**:

```bash
# Make changes to .ts files
# → TypeScript compiles automatically (if using watch)
# → Server restarts (if using nodemon)

# Run tests
npm test -- comments.service.test

# Run specific test file
npm test -- --testPathPattern=comments
```

#### 3. Client Changes

```bash
cd client

# Install new dependencies
npm install axios zustand

# Start dev server (hot reload enabled)
npm start
```

**Development Cycle**:

```bash
# Make changes to .jsx/.tsx files
# → Hot reload updates browser automatically

# Run tests
npm test -- CommentCard.test

# Run tests in watch mode
npm test -- --watch
```

#### 4. Add Tests

**Server Test Example**:

```typescript
// __tests__/comments.service.test.ts
import 'reflect-metadata';
import { CommentService } from '../comments.service';
import { createMockRepository } from '@/test-utils';

describe('CommentService', () => {
  let service: CommentService;
  let mockRepo: any;

  beforeEach(() => {
    mockRepo = createMockRepository();
    service = new CommentService(mockRepo);
  });

  it('should create comment', async () => {
    const data = { sessionId: '123', content: 'Test' };
    mockRepo.create.mockResolvedValue({ id: '1', ...data });

    const result = await service.createComment(data);

    expect(result).toHaveProperty('id');
    expect(mockRepo.create).toHaveBeenCalledWith(data);
  });
});
```

**Client Test Example**:

```javascript
// __tests__/CommentCard.test.jsx
import { render, screen } from '@/test-utils';
import { CommentCard } from '../CommentCard';

describe('CommentCard', () => {
  it('should render comment content', () => {
    const comment = {
      id: '1',
      content: 'Test comment',
      author: { name: 'John' },
    };

    render(<CommentCard comment={comment} />);

    expect(screen.getByText('Test comment')).toBeInTheDocument();
    expect(screen.getByText('John')).toBeInTheDocument();
  });
});
```

#### 5. Update Documentation

```bash
# If you added API endpoints, update API reference
vim docs/API-REFERENCE.md

# If you changed architecture, update architecture doc
vim docs/ARCHITECTURE.md

# Add inline code comments for complex logic
```

#### 6. Run Full Test Suite

```bash
# From project root
npm test

# Run E2E tests if you changed user-facing features
npm run test:e2e
```

---

## Testing Workflow

### Test-Driven Development (TDD)

```bash
# 1. Write failing test
npm test -- --watch comments.service.test

# 2. Implement feature (test fails initially)
# Edit comments.service.ts

# 3. Test passes
# 4. Refactor if needed
# 5. Commit

git add .
git commit -m "feat: add comment creation feature"
```

### Running Tests

**Unit Tests**:

```bash
# All server tests
cd server && npm test

# Specific file
npm test -- auth.service.test

# With coverage
npm test -- --coverage

# Watch mode
npm test -- --watch
```

**Client Tests**:

```bash
# All client tests
cd client && npm test

# Specific component
npm test -- CommentCard

# With coverage
npm test -- --coverage --watchAll=false
```

**E2E Tests**:

```bash
# All E2E tests
npx playwright test

# Specific test file
npx playwright test auth.spec.ts

# Debug mode
npx playwright test --debug

# Headed mode (see browser)
npx playwright test --headed

# UI mode (interactive)
npx playwright test --ui
```

### Test Coverage Goals

Maintain these coverage minimums:

- **Server**: >80% coverage
- **Client**: >75% coverage
- **Critical paths**: 100% coverage (auth, session creation)

```bash
# Generate coverage report
npm test -- --coverage

# View HTML report
open coverage/lcov-report/index.html
```

---

## Git Workflow

### Commit Message Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```bash
# Format
<type>(<scope>): <subject>

# Types
feat:     New feature
fix:      Bug fix
docs:     Documentation only
style:    Formatting, missing semicolons
refactor: Code change that neither fixes nor adds
test:     Adding tests
chore:    Build process, tooling

# Examples
git commit -m "feat(comments): add comment creation endpoint"
git commit -m "fix(auth): correct JWT expiration validation"
git commit -m "docs(api): update API reference with comment endpoints"
git commit -m "test(comments): add service layer tests"
```

### Branch Naming

```bash
# Format
<type>/<description-with-hyphens>

# Examples
feature/add-comments-feature
fix/auth-token-expiration
docs/update-api-reference
refactor/session-service-cleanup
```

### Pull Request Workflow

```bash
# 1. Ensure branch is up to date
git checkout main
git pull origin main
git checkout feature/add-comments
git rebase main

# 2. Run all tests
npm test
npm run test:e2e

# 3. Push branch
git push origin feature/add-comments

# 4. Open PR on GitHub
# - Fill in PR template
# - Link related issues
# - Add screenshots if UI changes
# - Request reviewers

# 5. Address review comments
git add .
git commit -m "fix: address PR review comments"
git push origin feature/add-comments

# 6. Merge when approved
# Use "Squash and merge" on GitHub
```

---

## Code Review

### Review Checklist

**Code Quality**:

- [ ] Follows project structure (layered/FSD)
- [ ] No direct req/res in services
- [ ] Proper error handling
- [ ] TypeScript types defined
- [ ] No hardcoded values (use env vars)

**Testing**:

- [ ] Tests added for new features
- [ ] All tests passing
- [ ] Coverage maintained/improved

**Documentation**:

- [ ] API docs updated if endpoints changed
- [ ] Comments added for complex logic
- [ ] README updated if setup changed

**Security**:

- [ ] Input validation with Zod
- [ ] Authentication checks where needed
- [ ] No sensitive data logged
- [ ] Passwords hashed, never plaintext

**Performance**:

- [ ] No N+1 queries
- [ ] Database queries optimized
- [ ] Large lists paginated
- [ ] Images/assets optimized

### Providing Feedback

```markdown
# Good feedback examples

## Suggestion

**File**: `auth.service.ts:45`
Consider extracting this password hashing logic into a separate utility function for reusability.

## Question

**File**: `comments.controller.ts:23`
Should we add rate limiting here to prevent spam?

## Required Change

**File**: `comments.validation.ts:10`
The content field should have a max length. Suggest adding `.max(500)`.

## Praise

**File**: `comments.test.ts`
Great test coverage! I like how you tested both success and error cases.
```

---

## Deployment

### Pre-Deployment Checklist

```bash
# 1. All tests pass
npm test
npm run test:e2e

# 2. No TypeScript errors
cd server && npm run compile

# 3. Build succeeds
cd client && npm run build

# 4. Environment variables configured
# Check .env.production files

# 5. Database migrations run
cd server && npm run migrate
```

### Docker Deployment

```bash
# Build images
docker-compose build

# Start services
docker-compose up -d

# Check logs
docker-compose logs -f

# Check service health
docker-compose ps
```

### Manual Deployment

```bash
# Server
cd server
npm run compile
npm start

# Client (build static files)
cd client
npm run build
# Serve build/ directory with nginx or similar
```

### Environment-Specific Config

**Development** (`.env.local`):

```bash
NODE_ENV=development
MONGODB_URL=mongodb://localhost:27017/mettle-dev
JWT_SECRET=dev-secret
```

**Production** (`.env.production`):

```bash
NODE_ENV=production
MONGODB_URL=mongodb+srv://...
JWT_SECRET=<strong-secret-from-vault>
LOG_LEVEL=error
```

---

## Troubleshooting

### Common Issues

#### "Cannot find module 'reflect-metadata'"

```bash
# Solution: Install reflect-metadata
cd server
npm install reflect-metadata

# Ensure it's imported at the top of test files
import 'reflect-metadata';
```

#### "Port 5000 already in use"

```bash
# Find process using port
lsof -i :5000

# Kill process
kill -9 <PID>

# Or change port in .env.local
PORT=5001
```

#### "MongoDB connection failed"

```bash
# Check MongoDB is running
# For Docker:
docker-compose ps

# For local MongoDB:
brew services list | grep mongodb

# Check connection string in .env.local
MONGODB_URL=mongodb://localhost:27017/mettle
```

#### TypeScript compilation errors

```bash
# Clear compiled files and rebuild
cd server
rm -rf dist/
npm run compile

# Check tsconfig.json is correct
cat tsconfig.json
```

#### React tests failing

```bash
# Clear Jest cache
cd client
npm test -- --clearCache

# Delete node_modules and reinstall
rm -rf node_modules
npm install
```

#### E2E tests timing out

```bash
# Increase timeout in playwright.config.ts
export default defineConfig({
  timeout: 60000, // 60 seconds
});

# Run with more verbose logging
npx playwright test --debug
```

### Getting Help

1. **Check documentation**: Start with `docs/` directory
2. **Search issues**: Check [GitHub Issues](https://github.com/ksawesome/Mettle/issues)
3. **Ask team**: Create discussion thread
4. **Debug logs**: Check server logs with `DEBUG=* npm start`

---

## Best Practices

### Code Style

- Use Prettier for formatting (configured in `.prettierrc`)
- Follow ESLint rules (configured in `.eslintrc`)
- Write self-documenting code with clear variable names
- Add comments for complex business logic only

### Performance

- Use React Query for server state (automatic caching)
- Implement pagination for large lists
- Add database indexes for frequent queries
- Use `useCallback` and `useMemo` judiciously

### Security

- Never commit `.env.local` files (in `.gitignore`)
- Validate all inputs with Zod schemas
- Use parameterized queries (Mongoose handles this)
- Keep dependencies updated (`npm audit`)

### Testing

- Write tests alongside feature development
- Test behavior, not implementation
- Use meaningful test descriptions
- Mock external dependencies

---

## Resources

- [Architecture Overview](../ARCHITECTURE.md)
- [API Reference](../API-REFERENCE.md)
- [Testing Guide](./guides/TESTING-QUICK-REFERENCE.md)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [React Query Docs](https://tanstack.com/query/latest)
- [Feature-Sliced Design](https://feature-sliced.design/)

---

**Last Updated**: November 2025  
**Maintainer**: Mettle Development Team

# Mettle API Reference

> **RESTful API Documentation** - Complete endpoint reference with examples

## Base URL

```text
Development: http://localhost:5000
Production: https://api.mettle.example.com
```

## Table of Contents

1. [Authentication](#authentication)
2. [Sessions](#sessions)
3. [Questions](#questions)
4. [Answers](#answers)
5. [Error Handling](#error-handling)
6. [Status Codes](#status-codes)

---

## Authentication

All authenticated endpoints require a JWT token in the `Authorization` header:

```http
Authorization: Bearer <your-jwt-token>
```

### POST /api/auth/signup

Register a new user account.

**Legacy Endpoint**: `POST /signup` (still supported)

#### Request

```http
POST /api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "designation": "student"
}
```

#### Request Body

| Field         | Type   | Required | Description                       |
| ------------- | ------ | -------- | --------------------------------- |
| `name`        | string | Yes      | User's full name (min 1 char)     |
| `email`       | string | Yes      | Valid email address               |
| `password`    | string | Yes      | Password (min 6 chars)            |
| `designation` | enum   | Yes      | Either `"student"` or `"teacher"` |

#### Response

**Success** (201 Created):

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "507f1f77bcf86cd799439011",
  "designation": "student"
}
```

**Error** (409 Conflict - Duplicate Email):

```json
{
  "error": "Email already exists"
}
```

**Error** (400 Bad Request - Validation):

```json
{
  "error": "Validation failed",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format"
    }
  ]
}
```

#### Example

```javascript
// Using axios
const response = await axios.post('/api/auth/signup', {
  name: 'Jane Smith',
  email: 'jane@example.com',
  password: 'securePass123',
  designation: 'student',
});

const { token, userId } = response.data;
```

---

### POST /api/auth/login

Authenticate with existing credentials.

**Legacy Endpoint**: `POST /login` (still supported)

#### Request

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

#### Request Body

| Field      | Type   | Required | Description              |
| ---------- | ------ | -------- | ------------------------ |
| `email`    | string | Yes      | Registered email address |
| `password` | string | Yes      | User's password          |

#### Response

**Success** (200 OK):

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "userId": "507f1f77bcf86cd799439011",
  "designation": "student"
}
```

**Error** (401 Unauthorized - Invalid Credentials):

```json
{
  "error": "Invalid email or password"
}
```

**Error** (404 Not Found - User Not Found):

```json
{
  "error": "User not found"
}
```

#### Example

```javascript
const response = await axios.post('/api/auth/login', {
  email: 'jane@example.com',
  password: 'securePass123',
});

// Store token for future requests
const { token } = response.data;
localStorage.setItem('authToken', token);
```

---

## Sessions

Session endpoints require authentication.

### POST /api/session/create

Create a new collaboration session.

**Legacy Endpoint**: `POST /createsession` (still supported)

#### Request

```http
POST /api/session/create
Authorization: Bearer <token>
Content-Type: application/json

{
  "sessionName": "Algorithm Study Session",
  "problem": "Binary Search Implementation"
}
```

#### Request Body

| Field         | Type   | Required | Description                 |
| ------------- | ------ | -------- | --------------------------- |
| `sessionName` | string | Yes      | Unique name for the session |
| `problem`     | string | Yes      | Problem/topic to work on    |

#### Response

**Success** (200 OK):

```json
{
  "sessionId": "507f1f77bcf86cd799439012",
  "sessionName": "Algorithm Study Session",
  "creator": "507f1f77bcf86cd799439011",
  "problem": "Binary Search Implementation",
  "createdAt": "2025-11-02T10:30:00.000Z"
}
```

**Error** (409 Conflict - Duplicate Session Name):

```json
{
  "error": "Session name already exists"
}
```

**Error** (401 Unauthorized):

```json
{
  "error": "Unauthorized access"
}
```

#### Example

```javascript
const response = await axios.post(
  '/api/session/create',
  {
    sessionName: 'Dynamic Programming Practice',
    problem: 'Longest Common Subsequence',
  },
  {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

const { sessionId } = response.data;
// Navigate to /:sessionId/roles
```

---

### GET /api/session/join/:id

Join an existing session and get details.

**Legacy Endpoint**: `GET /joinsession/:id` (still supported)

#### Request

```http
GET /api/session/join/507f1f77bcf86cd799439012
Authorization: Bearer <token>
```

#### URL Parameters

| Parameter | Type   | Description                   |
| --------- | ------ | ----------------------------- |
| `id`      | string | Session ID (MongoDB ObjectId) |

#### Response

**Success** (200 OK):

```json
{
  "sessionId": "507f1f77bcf86cd799439012",
  "sessionName": "Algorithm Study Session",
  "creator": {
    "userId": "507f1f77bcf86cd799439011",
    "name": "John Doe"
  },
  "problem": "Binary Search Implementation",
  "userOne": {
    "userId": "507f1f77bcf86cd799439011",
    "role": "driver",
    "online": true
  },
  "userTwo": null,
  "createdAt": "2025-11-02T10:30:00.000Z"
}
```

**Error** (404 Not Found):

```json
{
  "error": "Session not found"
}
```

**Error** (401 Unauthorized):

```json
{
  "error": "Unauthorized access"
}
```

#### Example

```javascript
const response = await axios.get(`/api/session/join/${sessionId}`, {
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const { sessionName, problem, userOne, userTwo } = response.data;
```

---

### GET /api/session/details/:sessionId

Get detailed session information including both users.

#### Request

```http
GET /api/session/details/507f1f77bcf86cd799439012
Authorization: Bearer <token>
```

#### Response

**Success** (200 OK):

```json
{
  "sessionId": "507f1f77bcf86cd799439012",
  "sessionName": "Algorithm Study Session",
  "problem": "Binary Search Implementation",
  "userOne": {
    "userId": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "role": "driver",
    "online": true,
    "socketId": "abc123"
  },
  "userTwo": {
    "userId": "507f1f77bcf86cd799439013",
    "name": "Jane Smith",
    "role": "navigator",
    "online": true,
    "socketId": "def456"
  },
  "createdAt": "2025-11-02T10:30:00.000Z",
  "updatedAt": "2025-11-02T11:15:00.000Z"
}
```

---

### GET /api/session/history

Get all sessions created by the authenticated user.

#### Request

```http
GET /api/session/history
Authorization: Bearer <token>
```

#### Response

**Success** (200 OK):

```json
{
  "sessions": [
    {
      "sessionId": "507f1f77bcf86cd799439012",
      "sessionName": "Algorithm Study Session",
      "problem": "Binary Search Implementation",
      "createdAt": "2025-11-02T10:30:00.000Z",
      "status": "active"
    },
    {
      "sessionId": "507f1f77bcf86cd799439014",
      "sessionName": "Data Structures Review",
      "problem": "Linked List Operations",
      "createdAt": "2025-11-01T14:20:00.000Z",
      "status": "completed"
    }
  ],
  "total": 2
}
```

#### Example

```javascript
const response = await axios.get('/api/session/history', {
  headers: { Authorization: `Bearer ${token}` },
});

const { sessions, total } = response.data;
```

---

## Questions

Question endpoints for retrieving problem sets.

### GET /api/question/:id

Get a specific question by ID.

#### Request

```http
GET /api/question/507f1f77bcf86cd799439015
Authorization: Bearer <token>
```

#### Response

**Success** (200 OK):

```json
{
  "questionId": "507f1f77bcf86cd799439015",
  "title": "Binary Search Implementation",
  "description": "Implement binary search algorithm for sorted arrays",
  "difficulty": "medium",
  "tags": ["algorithms", "searching", "divide-and-conquer"],
  "subQuestions": [
    {
      "subQuestionId": "507f1f77bcf86cd799439016",
      "title": "Write the function signature",
      "description": "Define the function with appropriate parameters",
      "order": 1
    },
    {
      "subQuestionId": "507f1f77bcf86cd799439017",
      "title": "Implement base cases",
      "description": "Handle empty array and single element cases",
      "order": 2
    }
  ]
}
```

**Error** (404 Not Found):

```json
{
  "error": "Question not found"
}
```

---

### GET /api/question/all

Get all available questions (paginated).

#### Request

```http
GET /api/question/all?page=1&limit=10
Authorization: Bearer <token>
```

#### Query Parameters

| Parameter    | Type   | Default | Description                         |
| ------------ | ------ | ------- | ----------------------------------- |
| `page`       | number | 1       | Page number (1-indexed)             |
| `limit`      | number | 10      | Results per page                    |
| `difficulty` | string | -       | Filter by: `easy`, `medium`, `hard` |
| `tag`        | string | -       | Filter by tag                       |

#### Response

**Success** (200 OK):

```json
{
  "questions": [
    {
      "questionId": "507f1f77bcf86cd799439015",
      "title": "Binary Search Implementation",
      "difficulty": "medium",
      "tags": ["algorithms", "searching"]
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalResults": 47,
    "hasNext": true,
    "hasPrevious": false
  }
}
```

---

## Answers

Answer submission endpoints.

### POST /api/answer/submit

Submit an answer to a sub-question.

#### Request

```http
POST /api/answer/submit
Authorization: Bearer <token>
Content-Type: application/json

{
  "sessionId": "507f1f77bcf86cd799439012",
  "subQuestionId": "507f1f77bcf86cd799439016",
  "answer": "function binarySearch(arr, target) { ... }",
  "language": "javascript"
}
```

#### Request Body

| Field           | Type   | Required | Description                 |
| --------------- | ------ | -------- | --------------------------- |
| `sessionId`     | string | Yes      | Active session ID           |
| `subQuestionId` | string | Yes      | Sub-question being answered |
| `answer`        | string | Yes      | User's answer/code          |
| `language`      | string | No       | Programming language used   |

#### Response

**Success** (201 Created):

```json
{
  "answerId": "507f1f77bcf86cd799439018",
  "sessionId": "507f1f77bcf86cd799439012",
  "subQuestionId": "507f1f77bcf86cd799439016",
  "submittedBy": "507f1f77bcf86cd799439011",
  "submittedAt": "2025-11-02T11:30:00.000Z",
  "status": "submitted"
}
```

---

### GET /api/answer/session/:sessionId

Get all answers submitted in a session.

#### Request

```http
GET /api/answer/session/507f1f77bcf86cd799439012
Authorization: Bearer <token>
```

#### Response

**Success** (200 OK):

```json
{
  "answers": [
    {
      "answerId": "507f1f77bcf86cd799439018",
      "subQuestionId": "507f1f77bcf86cd799439016",
      "answer": "function binarySearch(arr, target) { ... }",
      "language": "javascript",
      "submittedBy": {
        "userId": "507f1f77bcf86cd799439011",
        "name": "John Doe"
      },
      "submittedAt": "2025-11-02T11:30:00.000Z"
    }
  ],
  "total": 1
}
```

---

## Error Handling

All errors follow a consistent format:

### Error Response Structure

```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE",
  "details": [] // Optional, for validation errors
}
```

### Common Error Codes

| Code               | Description                         |
| ------------------ | ----------------------------------- |
| `VALIDATION_ERROR` | Request validation failed           |
| `UNAUTHORIZED`     | Missing or invalid JWT token        |
| `FORBIDDEN`        | User lacks required permissions     |
| `NOT_FOUND`        | Resource doesn't exist              |
| `CONFLICT`         | Resource already exists (duplicate) |
| `INTERNAL_ERROR`   | Server error (500)                  |

### Validation Error Example

```json
{
  "error": "Validation failed",
  "code": "VALIDATION_ERROR",
  "details": [
    {
      "field": "email",
      "message": "Invalid email format",
      "value": "not-an-email"
    },
    {
      "field": "password",
      "message": "Password must be at least 6 characters",
      "value": "123"
    }
  ]
}
```

---

## Status Codes

### Success Codes

| Code | Meaning    | Usage                                                  |
| ---- | ---------- | ------------------------------------------------------ |
| 200  | OK         | Successful GET, login                                  |
| 201  | Created    | Successful resource creation (signup, session, answer) |
| 204  | No Content | Successful DELETE                                      |

### Client Error Codes

| Code | Meaning      | Usage                                      |
| ---- | ------------ | ------------------------------------------ |
| 400  | Bad Request  | Validation errors, malformed requests      |
| 401  | Unauthorized | Missing/invalid JWT, wrong credentials     |
| 403  | Forbidden    | User lacks required role (student/teacher) |
| 404  | Not Found    | Resource doesn't exist                     |
| 409  | Conflict     | Duplicate email, duplicate session name    |

### Server Error Codes

| Code | Meaning               | Usage                      |
| ---- | --------------------- | -------------------------- |
| 500  | Internal Server Error | Unexpected server errors   |
| 503  | Service Unavailable   | Database connection issues |

---

## Rate Limiting

**Current**: No rate limiting implemented

**Planned**:

- 100 requests per 15 minutes per IP
- 1000 requests per hour per authenticated user
- Separate limits for WebSocket connections

---

## Webhooks

**Status**: Not implemented

**Planned**:

- Session completion notifications
- Partner join/leave events
- Answer submission events

---

## API Versioning

**Current Version**: v1 (implicit)

**Format**: `/api/v1/...` (future)

**Deprecation Policy**: 6 months notice for breaking changes

---

## Authentication Flow

### Complete Authentication Sequence

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    participant DB as Database

    C->>S: POST /api/auth/signup
    S->>DB: Check email exists
    DB-->>S: Email available
    S->>DB: Create user (hashed password)
    DB-->>S: User created
    S->>S: Generate JWT (7 day expiry)
    S-->>C: 201 Created + token

    C->>C: Store token in localStorage
    C->>C: Attach to axios interceptor

    C->>S: GET /api/session/history (with token)
    S->>S: Verify JWT signature
    S->>S: Check expiration
    S->>DB: Fetch user sessions
    DB-->>S: Sessions data
    S-->>C: 200 OK + sessions
```

---

## Best Practices

### Client-Side

1. **Store tokens securely**:

```javascript
// Use Zustand + localStorage
const useAuthStore = create(
  persist(
    (set) => ({
      token: null,
      setToken: (token) => set({ token }),
    }),
    { name: 'auth-storage' }
  )
);
```

2. **Handle token expiration**:

```javascript
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired, logout user
      authStore.logout();
      navigate('/login');
    }
    return Promise.reject(error);
  }
);
```

3. **Use React Query for caching**:

```javascript
const { data } = useQuery({
  queryKey: ['sessions'],
  queryFn: () => sessionApi.getHistory(),
  staleTime: 5 * 60 * 1000, // 5 minutes
});
```

### Server-Side

1. **Always validate inputs**:

```typescript
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

const validatedData = schema.parse(req.body);
```

2. **Use dependency injection**:

```typescript
@injectable()
class AuthService {
  constructor(@inject('AuthRepository') private repo: AuthRepository) {}
}
```

3. **Never expose internal errors**:

```typescript
try {
  // ... operation
} catch (error) {
  logger.error('Internal error:', error);
  throw new ApiError('An error occurred', 500);
}
```

---

## Testing API Endpoints

### Using curl

```bash
# Signup
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123","designation":"student"}'

# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# Create session (with token)
curl -X POST http://localhost:5000/api/session/create \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-token>" \
  -d '{"sessionName":"Test Session","problem":"Test Problem"}'
```

### Using Postman/Insomnia

1. Create environment variables:
   - `baseUrl`: `http://localhost:5000`
   - `token`: (set after login)

2. Collection structure:

```text
Mettle API/
├── Auth/
│   ├── Signup
│   └── Login
├── Sessions/
│   ├── Create Session
│   ├── Join Session
│   └── Get History
└── Questions/
    ├── Get Question
    └── Get All Questions
```

---

## Migration from Legacy Endpoints

### Endpoint Mapping

| Old Endpoint           | New Endpoint                | Status         |
| ---------------------- | --------------------------- | -------------- |
| `POST /login`          | `POST /api/auth/login`      | Both supported |
| `POST /signup`         | `POST /api/auth/signup`     | Both supported |
| `POST /createsession`  | `POST /api/session/create`  | Both supported |
| `GET /joinsession/:id` | `GET /api/session/join/:id` | Both supported |

### Migration Timeline

- **Current**: All old endpoints functional
- **Q1 2026**: Deprecation warnings added
- **Q3 2026**: Old endpoints removed

---

## Resources

- [Socket.IO Events](../server/sockets/SOCKET.md)
- [Architecture Overview](./ARCHITECTURE.md)
- [Testing Guide](./guides/TESTING-QUICK-REFERENCE.md)

---

**Last Updated**: November 2025  
**API Version**: 1.0  
**Status**: Production-ready

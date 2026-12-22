---
id: {{SPEC_ID}}
title: {{TITLE}}
type: api
status: draft
version: 1.0.0
author: "@{{GITHUB_USER}}"
created: {{DATE}}
updated: {{DATE}}
tags: []
depends_on: []
implements: []
supersedes: []
related: []
reviewers: []
---

# {{TITLE}}

## Overview
Brief description of the API, its purpose, and scope.

## Base URL
```
https://api.example.com/v1
```

## Authentication
- Type: Bearer Token (JWT)
- Header: `Authorization: Bearer <token>`
- Token endpoint: `POST /api/auth/login`

## Rate Limiting
- 1000 requests/minute per IP
- 5000 requests/minute per authenticated user
- Headers: `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`

## Error Responses
All error responses follow this format:
```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {}
  }
}
```

Common error codes:
| Code | HTTP Status | Description |
|------|-------------|-------------|
| VALIDATION_ERROR | 400 | Request validation failed |
| UNAUTHORIZED | 401 | Missing or invalid token |
| FORBIDDEN | 403 | Insufficient permissions |
| NOT_FOUND | 404 | Resource not found |
| CONFLICT | 409 | Resource conflict |
| RATE_LIMITED | 429 | Rate limit exceeded |
| INTERNAL_ERROR | 500 | Server error |

## Endpoints

### POST /api/auth/register
Register a new user account.

#### Request
```json
{
  "email": "user@example.com",
  "password": "securePassword123",
  "name": "John Doe"
}
```

#### Response (201 Created)
```json
{
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "email": "user@example.com",
    "name": "John Doe",
    "created_at": "2026-01-15T10:30:00Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Errors
- 400: VALIDATION_ERROR (invalid email, weak password)
- 409: CONFLICT (email already registered)

---

### POST /api/auth/login
Authenticate user and return access token.

#### Request
```json
{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

#### Response (200 OK)
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 86400,
  "token_type": "Bearer"
}
```

#### Errors
- 400: VALIDATION_ERROR
- 401: UNAUTHORIZED (invalid credentials)

---

### POST /api/auth/refresh
Refresh access token using refresh token.

#### Request
```json
{
  "refresh_token": "dGhpcyBpcyBhIHJlZnJlc2ggdG9rZW4..."
}
```

#### Response (200 OK)
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 86400,
  "token_type": "Bearer"
}
```

#### Errors
- 401: UNAUTHORIZED (invalid/expired refresh token)

## Data Models

### User
```json
{
  "type": "object",
  "title": "User",
  "properties": {
    "id": {
      "type": "string",
      "format": "uuid",
      "description": "Unique user identifier"
    },
    "email": {
      "type": "string",
      "format": "email",
      "description": "User email address"
    },
    "name": {
      "type": "string",
      "description": "User display name"
    },
    "created_at": {
      "type": "string",
      "format": "date-time",
      "description": "Account creation timestamp"
    },
    "updated_at": {
      "type": "string",
      "format": "date-time",
      "description": "Last update timestamp"
    }
  },
  "required": ["id", "email", "created_at"]
}
```

### Token
```json
{
  "type": "object",
  "title": "Token",
  "properties": {
    "token": {
      "type": "string",
      "description": "JWT access token"
    },
    "expires_in": {
      "type": "integer",
      "description": "Token lifetime in seconds"
    },
    "token_type": {
      "type": "string",
      "enum": ["Bearer"],
      "description": "Token type"
    }
  },
  "required": ["token", "expires_in", "token_type"]
}
```

### RegisterRequest
```json
{
  "type": "object",
  "title": "RegisterRequest",
  "properties": {
    "email": {
      "type": "string",
      "format": "email",
      "description": "User email address"
    },
    "password": {
      "type": "string",
      "minLength": 8,
      "description": "User password (min 8 characters)"
    },
    "name": {
      "type": "string",
      "maxLength": 100,
      "description": "User display name"
    }
  },
  "required": ["email", "password"]
}
```

### LoginRequest
```json
{
  "type": "object",
  "title": "LoginRequest",
  "properties": {
    "email": {
      "type": "string",
      "format": "email",
      "description": "User email address"
    },
    "password": {
      "type": "string",
      "description": "User password"
    }
  },
  "required": ["email", "password"]
}
```

## Security Considerations
- Passwords hashed with bcrypt (cost >= 12)
- JWT tokens signed with RS256
- Tokens expire in 24 hours
- Refresh tokens rotate on use
- Rate limiting on auth endpoints
- CORS configured for allowed origins only
- Helmet.js for security headers

## Versioning
- URL versioning: `/v1/`, `/v2/`
- Header versioning: `Accept: application/vnd.example.v1+json`
- Deprecation policy: 6 months notice
- Sunset headers on deprecated endpoints

## Testing
- Contract tests for each endpoint
- Integration tests for auth flows
- Load tests for rate limiting
- Security tests for auth bypass

## Changelog
- 1.0.0 ({{DATE}}): Initial draft
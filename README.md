# Spec Kit

**Specification-driven development toolkit** for creating, managing, and validating technical specifications.

## Features

- 📝 **Structured Specifications** - Consistent format with frontmatter and standardized sections
- ✅ **Validation** - Automated validation of specs against rules and schemas
- 🔗 **Cross-references** - Link specifications with dependency tracking
- 🎨 **Generation** - Generate docs, API contracts (OpenAPI), code stubs, diagrams
- 👥 **Review Workflow** - Checklists, assignments, status tracking
- 🔄 **Sync** - Keep specs and implementation in sync
- 📚 **Documentation Sites** - Generate beautiful docs from specs
- 🔍 **Searchable Index** - Query specs programmatically
- 📦 **Migration** - Version upgrades and format conversions

## Quick Start

```bash
# Install dependencies
npm install

# Initialize a new project
npm run spec:init my-project --template=advanced

# Create your first specification
npm run spec:create user-auth --type=api

# Validate all specifications
npm run spec:validate --all

# Generate documentation
npm run spec:docs

# Generate OpenAPI spec
npm run spec:generate specs/001-user-auth-api.md --output=openapi
```

## Specification Types

| Type | Description | Use Case |
|------|-------------|----------|
| `feature` | Product feature specification | New functionality |
| `api` | API contract specification | REST/gRPC/GraphQL APIs |
| `architecture` | Architecture decision record (ADR) | System design decisions |
| `process` | Operational process documentation | Runbooks, procedures |
| `data` | Data model/schema specification | Database schemas, events |
| `security` | Security requirements/threat model | Threat modeling, compliance |

## Specification Format

Each spec is a Markdown file with YAML frontmatter:

```yaml
---
id: SPEC-001
title: User Authentication API
type: api
status: draft
version: 1.0.0
author: "@username"
created: 2026-01-15
updated: 2026-01-15
tags: [auth, api, security]
depends_on: []
implements: []
supersedes: []
related: [SPEC-002]
reviewers: ["@reviewer1"]
---

# User Authentication API

## Overview
Brief description...

## Requirements
### Functional Requirements
- FR-001: Users can register with email/password
- FR-002: Users can login and receive JWT token

## Endpoints
### POST /api/auth/register
Register a new user.

## Data Models
### User
```json
{
  "id": "uuid",
  "email": "string",
  "created_at": "timestamp"
}
```

## Security Considerations
- Passwords must be hashed with bcrypt
- JWT tokens signed with RS256

## Testing
- Unit tests for each endpoint
- Integration tests for auth flow

## Changelog
- 1.0.0 (2026-01-15): Initial draft
```

## Commands

### Initialize Project
```bash
npm run spec:init [name] [--template=basic|advanced|api|cli]
```

### Create Specification
```bash
npm run spec:create <name> [--type=feature|api|architecture|process|data|security] [--id=SPEC-001] [--tags=tag1,tag2] [--depends=SPEC-002]
```

### Validate Specifications
```bash
npm run spec:validate [--all] [--spec=path] [--strict] [--fix] [--format=text|json|junit]
```

### Manage Links
```bash
npm run spec:link <source> <target> [--type=depends|related|supersedes|implements] [--validate] [--graph]
```

### Generate Artifacts
```bash
npm run spec:generate <spec> [--output=markdown|html|pdf|openapi|asyncapi|code] [--template=custom] [--output-dir=./out]
```

### Review Specifications
```bash
npm run spec:review [--spec=path] [--reviewer=@user] [--checklist=api-design] [--assign] [--status=approved] [--comment="LGTM"]
```

### Sync with Code
```bash
npm run spec:sync [--direction=spec-to-code|code-to-spec] [--spec=path] [--dry-run] [--force] [--report]
```

### Build Index
```bash
npm run spec:index [--rebuild] [--format=json|graphql] [--output=file] [--watch]
```

### Migrate Specifications
```bash
npm run spec:migrate <from> <to> [--all] [--spec=path] [--dry-run] [--backup] [--transform=script]
```

### Generate Documentation
```bash
npm run spec:docs [--output-dir=./docs] [--theme=default|minimal|corporate] [--format=html|docusaurus|vuepress] [--serve]
```

## Configuration

All configuration in `spec-kit.config.yaml`:

```yaml
project:
  name: "My Project"
  repository: "https://github.com/org/repo"

validation:
  required_frontmatter:
    - id
    - title
    - type
    - status
    - version
    - author
    - created

review:
  required_reviewers: 2
  checklists:
    - name: "api-design"
      file: "checklists/api-design.md"

docs:
  theme: "default"
  generate_api_reference: true
```

## GitHub Integration

### Branch Protection
Require spec validation on PRs:

```yaml
# .github/workflows/spec-validation.yml
name: Spec Validation
on:
  pull_request:
    paths: ['specs/**', 'spec-kit.config.yaml']
jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci && npm run spec:validate --all --strict
```

### Collaborators
Add reviewers to CODEOWNERS:
```
specs/ @VictorHumberto01
templates/ @VictorHumberto01
spec-kit.config.yaml @VictorHumberto01
```

## Project Structure

```
spec-kit-project/
├── .claude/
│   └── skills/           # Skill definitions
├── specs/                # Specification files
├── templates/            # Templates for spec types
│   └── generation/       # Output generation templates
├── scripts/              # CLI scripts
├── checklists/           # Review checklists
├── spec-kit.config.yaml  # Configuration
├── package.json          # NPM scripts
└── CLAUDE.md             # This file
```

## License

MIT License - see LICENSE file for details.
# Spec Kit - CLAUDE.md

## Project Overview

This repository contains Claude Code skills, specifications, and configurations for **Spec Kit** - a specification-driven development toolkit that helps teams create, maintain, and validate technical specifications.

## Skills

### Core Skills

#### 1. spec-init
Initialize a new Spec Kit project with proper structure and templates.

```bash
# Usage
/spec-init [project-name] [--template=basic|advanced|api|cli]
```

**What it does:**
- Creates spec directory structure (`specs/`, `templates/`, `scripts/`)
- Generates base configuration files
- Sets up validation rules
- Creates example specifications

#### 2. spec-create
Create a new specification from templates.

```bash
# Usage
/spec-create <spec-name> [--type=feature|api|architecture|process] [--template=<template-name>]
```

**What it does:**
- Selects appropriate template based on type
- Prompts for required metadata
- Creates spec file with frontmatter
- Links to related specs if specified

#### 3. spec-validate
Validate specifications against rules and schemas.

```bash
# Usage
/spec-validate [--all] [--spec=<spec-path>] [--strict] [--fix]
```

**What it does:**
- Checks frontmatter completeness
- Validates cross-references
- Ensures required sections exist
- Runs custom validation rules
- Auto-fixes common issues with `--fix`

#### 4. spec-link
Manage cross-references between specifications.

```bash
# Usage
/spec-link <source-spec> <target-spec> [--type=depends|related|supersedes|implements]
```

**What it does:**
- Creates bidirectional links
- Updates link indexes
- Validates link integrity
- Generates dependency graphs

#### 5. spec-generate
Generate artifacts from specifications.

```bash
# Usage
/spec-generate <spec-path> [--output=markdown|html|pdf|openapi|asyncapi|code] [--template=<custom-template>]
```

**What it does:**
- Renders specs to various formats
- Supports custom templates
- Generates API contracts (OpenAPI/AsyncAPI)
- Produces implementation scaffolding

#### 6. spec-review
Review specifications for quality and completeness.

```bash
# Usage
/spec-review [--spec=<spec-path>] [--reviewer=<github-user>] [--checklist=<checklist-name>]
```

**What it does:**
- Runs automated quality checks
- Assigns human reviewers
- Tracks review status
- Generates review reports

#### 7. spec-sync
Synchronize specifications with implementation.

```bash
# Usage
/spec-sync [--direction=spec-to-code|code-to-spec] [--dry-run]
```

**What it does:**
- Detects drift between specs and code
- Updates implementation stubs
- Extracts specs from code annotations
- Reports inconsistencies

### Utility Skills

#### 8. spec-index
Build and maintain specification indexes.

```bash
# Usage
/spec-index [--rebuild] [--format=json|yaml|graphql]
```

#### 9. spec-migrate
Migrate specifications between versions/formats.

```bash
# Usage
/spec-migrate <from-version> <to-version> [--spec=<spec-path>]
```

#### 10. spec-docs
Generate documentation site from specifications.

```bash
# Usage
/spec-docs [--output-dir=./docs] [--theme=default|minimal|corporate]
```

## Specifications

### Spec File Format

Each specification is a Markdown file with YAML frontmatter:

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
related: [SPEC-002, SPEC-003]
reviewers: ["@reviewer1", "@reviewer2"]
---

# User Authentication API

## Overview
Brief description of what this spec covers.

## Requirements
### Functional Requirements
- FR-001: Users can register with email/password
- FR-002: Users can login and receive JWT token
- FR-003: Tokens expire after 24 hours

### Non-Functional Requirements
- NFR-001: API responds within 200ms (p95)
- NFR-002: Support 10,000 concurrent users

## API Endpoints
### POST /api/auth/register
Register a new user.

### POST /api/auth/login
Authenticate user and return token.

## Data Models
### User
```json
{
  "id": "uuid",
  "email": "string",
  "password_hash": "string",
  "created_at": "timestamp",
  "updated_at": "timestamp"
}
```

## Security Considerations
- Passwords must be hashed with bcrypt (cost >= 12)
- JWT tokens signed with RS256
- Rate limiting on auth endpoints

## Testing
- Unit tests for each endpoint
- Integration tests for auth flow
- Load tests for NFR-001

## Open Questions
- [ ] Should we support OAuth providers?
- [ ] What about MFA?

## Changelog
- 1.0.0 (2026-01-15): Initial draft
```

### Specification Types

| Type | Description | Template |
|------|-------------|----------|
| `feature` | Product feature specification | `templates/feature.md` |
| `api` | API contract specification | `templates/api.md` |
| `architecture` | System architecture decision | `templates/architecture.md` |
| `process` | Operational process documentation | `templates/process.md` |
| `data` | Data model/schema specification | `templates/data.md` |
| `security` | Security requirements/threat model | `templates/security.md` |

### Status Values

- `draft` - Work in progress, not reviewed
- `review` - Under active review
- `approved` - Approved for implementation
- `implemented` - Code exists matching spec
- `deprecated` - No longer valid
- `superseded` - Replaced by newer spec

## Configuration

### spec-kit.config.yaml

```yaml
project:
  name: "My Project"
  repository: "https://github.com/org/repo"
  spec_directory: "specs"
  template_directory: "templates"
  
validation:
  required_frontmatter:
    - id
    - title
    - type
    - status
    - version
    - author
    - created
  required_sections:
    - overview
    - requirements
  max_line_length: 120
  forbidden_patterns:
    - "TODO:"
    - "FIXME:"
    
linking:
  auto_link: true
  validate_on_commit: true
  generate_graph: true
  
generation:
  default_output: "markdown"
  templates:
    markdown: "templates/generation/markdown.hbs"
    html: "templates/generation/html.hbs"
    openapi: "templates/generation/openapi.hbs"
    
review:
  required_reviewers: 2
  checklists:
    - name: "api-design"
      file: "checklists/api-design.md"
    - name: "security"
      file: "checklists/security.md"
      
sync:
  code_directories:
    - "src"
    - "tests"
  annotation_patterns:
    - "@spec:"
    - "@implements:"
```

## Directory Structure

```
spec-kit-project/
├── .claude/
│   ├── skills/
│   │   ├── spec-init.md
│   │   ├── spec-create.md
│   │   ├── spec-validate.md
│   │   ├── spec-link.md
│   │   ├── spec-generate.md
│   │   ├── spec-review.md
│   │   ├── spec-sync.md
│   │   ├── spec-index.md
│   │   ├── spec-migrate.md
│   │   └── spec-docs.md
│   └── settings.json
├── specs/
│   ├── 001-user-auth-api.md
│   ├── 002-user-profile-api.md
│   └── architecture/
│       └── 001-microservices-decision.md
├── templates/
│   ├── feature.md
│   ├── api.md
│   ├── architecture.md
│   ├── process.md
│   ├── data.md
│   ├── security.md
│   └── generation/
│       ├── markdown.hbs
│       ├── html.hbs
│       └── openapi.hbs
├── scripts/
│   ├── validate-spec.js
│   ├── generate-docs.js
│   └── sync-specs.js
├── checklists/
│   ├── api-design.md
│   └── security.md
├── spec-kit.config.yaml
└── CLAUDE.md
```

## GitHub Integration

### Repository Settings

1. **Branch Protection**: Require spec validation on PRs
2. **Labels**: 
   - `spec:draft` - Draft specifications
   - `spec:review` - Under review
   - `spec:approved` - Approved
   - `spec:implemented` - Implemented
   - `spec:deprecated` - Deprecated
3. **Actions**: CI workflow for validation

### GitHub Actions Workflow

```yaml
# .github/workflows/spec-validation.yml
name: Spec Validation

on:
  pull_request:
    paths:
      - 'specs/**'
      - 'spec-kit.config.yaml'

jobs:
  validate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Install dependencies
        run: npm ci
      - name: Validate specs
        run: npm run spec:validate -- --all --strict
      - name: Check links
        run: npm run spec:link -- --validate
```

### Access for VictorHumberto01

To grant access to https://github.com/VictorHumberto01:

1. **Repository Settings → Collaborators**
   - Add `VictorHumberto01` with **Write** access
   - Or add to a team with Write access

2. **Branch Protection Rules**
   - Require status checks to pass
   - Require review from code owners
   - Include VictorHumberto01 in CODEOWNERS for specs

3. **CODEOWNERS File**
   ```
   specs/ @VictorHumberto01
   templates/ @VictorHumberto01
   spec-kit.config.yaml @VictorHumberto01
   ```

## Quick Start

```bash
# Clone the repository
git clone https://github.com/your-org/spec-kit-project.git
cd spec-kit-project

# Install dependencies
npm install

# Initialize Spec Kit (if not already done)
/spec-init my-project

# Create your first spec
/spec-create user-authentication --type=api

# Validate all specs
/spec-validate --all

# Generate documentation
/spec-docs --output-dir=./docs

# Sync with code
/spec-sync --direction=spec-to-code
```

## Best Practices

1. **One spec per file** - Keep specifications focused and atomic
2. **Use semantic IDs** - `SPEC-<number>-<short-name>` format
3. **Link liberally** - Cross-reference related specs
4. **Review before implement** - Never implement unreviewed specs
5. **Keep specs current** - Update specs when implementation changes
6. **Automate validation** - Run validation in CI/CD
7. **Document decisions** - Use architecture specs for ADRs

## Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| Validation fails on frontmatter | Check required fields in config |
| Broken cross-references | Run `/spec-link --validate` |
| Generation template errors | Verify template syntax in `templates/generation/` |
| Sync detects false drift | Check annotation patterns in config |

## License

MIT License - See LICENSE file for details.

---

*Generated with Spec Kit CLAUDE.md template*
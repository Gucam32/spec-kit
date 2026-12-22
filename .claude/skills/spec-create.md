---
name: spec-create
description: Create a new specification from templates
---

# spec-create Skill

Create a new specification from templates.

## Usage

```
/spec-create <spec-name> [--type=feature|api|architecture|process|data|security] [--template=<template-name>] [--id=<spec-id>] [--tags=<tag1,tag2>] [--depends=<spec-id>]
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| spec-name | string | Yes | - | Name of the specification (kebab-case) |
| --type | string | No | feature | Specification type |
| --template | string | No | auto | Specific template file to use |
| --id | string | No | auto-generated | Custom specification ID |
| --tags | string | No | - | Comma-separated tags |
| --depends | string | No | - | Comma-separated spec IDs this depends on |

## Specification Types

| Type | Template | Description |
|------|----------|-------------|
| feature | templates/feature.md | Product feature specification |
| api | templates/api.md | API contract specification |
| architecture | templates/architecture.md | Architecture decision record |
| process | templates/process.md | Operational process documentation |
| data | templates/data.md | Data model/schema specification |
| security | templates/security.md | Security requirements/threat model |

## What It Does

1. Selects appropriate template based on type
2. Prompts for required metadata (interactive mode)
3. Generates unique spec ID if not provided
4. Creates spec file with proper frontmatter
5. Adds to spec index
6. Creates link entries for dependencies

## Frontmatter Fields

```yaml
---
id: SPEC-001              # Unique identifier (auto-generated if not provided)
title: Spec Title         # Human-readable title (from spec-name)
type: feature             # Specification type
status: draft             # Current status (draft|review|approved|implemented|deprecated|superseded)
version: 1.0.0            # Semantic version
author: "@username"       # GitHub username of author
created: 2026-01-15       # Creation date (ISO 8601)
updated: 2026-01-15       # Last update date (ISO 8601)
tags: [tag1, tag2]        # Categorization tags
depends_on: [SPEC-002]    # Specifications this depends on
implements: []            # Specifications this implements
supersedes: []            # Specifications this replaces
related: [SPEC-003]       # Related specifications
reviewers: ["@user1"]     # Assigned reviewers
---
```

## Template Structure

Each template provides:

1. **Frontmatter skeleton** - Required and optional fields
2. **Section headers** - Standardized structure for the spec type
3. **Guidance comments** - Instructions for each section
4. **Examples** - Sample content for reference

## Example

```bash
# Create an API specification
/spec-create user-authentication --type=api --tags=auth,security --depends=SPEC-001

# Create an architecture decision
/spec-create microservices-migration --type=architecture --id=ADR-001

# Create with custom template
/spec-create custom-spec --template=templates/custom/my-template.md
```

## Implementation

```javascript
// spec-create.js
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

function createSpec(name, options) {
  const specDir = 'specs';
  const templateDir = 'templates';
  
  // Determine template
  const templateFile = options.template || `${templateDir}/${options.type}.md`;
  
  // Generate ID if not provided
  const specId = options.id || generateNextId(specDir);
  
  // Read template
  const template = fs.readFileSync(templateFile, 'utf8');
  
  // Prepare frontmatter
  const frontmatter = {
    id: specId,
    title: name.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
    type: options.type,
    status: 'draft',
    version: '1.0.0',
    author: getGitUser(),
    created: new Date().toISOString().split('T')[0],
    updated: new Date().toISOString().split('T')[0],
    tags: options.tags ? options.tags.split(',') : [],
    depends_on: options.depends ? options.depends.split(',') : [],
    implements: [],
    supersedes: [],
    related: [],
    reviewers: []
  };
  
  // Replace placeholders in template
  let content = template.replace('{{FRONTMATTER}}', yaml.dump(frontmatter));
  content = content.replace('{{SPEC_ID}}', specId);
  content = content.replace('{{TITLE}}', frontmatter.title);
  content = content.replace('{{DATE}}', frontmatter.created);
  
  // Write spec file
  const fileName = `${specId.toLowerCase()}-${name}.md`;
  const filePath = path.join(specDir, fileName);
  fs.writeFileSync(filePath, content);
  
  // Update index
  updateIndex(specId, filePath, frontmatter);
  
  console.log(`Created specification: ${filePath}`);
  return filePath;
}
```

## Related Skills

- [[spec-validate]] - Validate the created specification
- [[spec-link]] - Manage cross-references
- [[spec-review]] - Request review for the specification
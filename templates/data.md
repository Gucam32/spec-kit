---
id: {{SPEC_ID}}
title: {{TITLE}}
type: data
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
Description of the data model, its purpose, and domain.

## Entities

### Entity: {{ENTITY_NAME}}
**Description:** What this entity represents.

**Attributes:**
| Attribute | Type | Constraints | Description |
|-----------|------|-------------|-------------|
| id | UUID | PK, Not Null, Unique | Unique identifier |
| created_at | Timestamp | Not Null, Default: now() | Creation timestamp |
| updated_at | Timestamp | Not Null, Default: now() | Last update timestamp |

**Indexes:**
- Primary Key: id
- Unique: (fields)
- Index: (fields)

**Relationships:**
- Has Many: RelatedEntity (via foreign_key)
- Belongs To: ParentEntity (via parent_id)

**JSON Schema:**
```json
{
  "type": "object",
  "title": "{{ENTITY_NAME}}",
  "properties": {
    "id": { "type": "string", "format": "uuid" },
    "created_at": { "type": "string", "format": "date-time" },
    "updated_at": { "type": "string", "format": "date-time" }
  },
  "required": ["id", "created_at"]
}
```

## Relationships

### {{RELATIONSHIP_NAME}}
**Type:** One-to-Many / Many-to-Many / One-to-One
**From:** EntityA (field)
**To:** EntityB (field)
**Cascade:** Delete / Restrict / Set Null

## Constraints

### Business Rules
- Rule 1: Description
- Rule 2: Description

### Validation Rules
- Field: Validation rule
- Field: Validation rule

## Data Lifecycle

### Creation
How and when entities are created.

### Updates
How entities are updated, audit trail requirements.

### Archival
When and how entities are archived.

### Deletion
Soft delete vs hard delete, retention policies.

## Storage

### Database
- Technology: PostgreSQL / MongoDB / etc.
- Schema: schema_name
- Table/Collection: table_name

### Partitioning
- Strategy: Range / Hash / List
- Partition key: field

### Backup & Recovery
- Backup frequency
- Recovery point objective (RPO)
- Recovery time objective (RTO)

## Migration

### Initial Schema
```sql
CREATE TABLE entity_name (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

### Migrations
- Migration 1: Description
- Migration 2: Description

## Access Patterns
| Query | Frequency | Performance Target |
|-------|-----------|-------------------|
| Get by ID | High | < 10ms |
| List with filters | Medium | < 100ms |

## Security
- Encryption at rest: Yes/No
- Encryption in transit: Yes/No
- PII fields: List
- Access control: Row-level / Column-level

## Changelog
- 1.0.0 ({{DATE}}): Initial draft
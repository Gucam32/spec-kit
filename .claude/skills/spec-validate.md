---
name: spec-validate
description: Validate specifications against rules and schemas
---

# spec-validate Skill

Validate specifications against rules and schemas.

## Usage

```
/spec-validate [--all] [--spec=<spec-path>] [--strict] [--fix] [--format=text|json|junit]
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| --all | boolean | No | false | Validate all specifications |
| --spec | string | No | - | Validate specific specification file |
| --strict | boolean | No | false | Enable strict validation (warnings become errors) |
| --fix | boolean | No | false | Auto-fix common issues |
| --format | string | No | text | Output format: text, json, junit |

## Validation Rules

### Frontmatter Validation

| Rule | Severity | Description |
|------|----------|-------------|
| required-fields | Error | All required frontmatter fields present |
| valid-id-format | Error | ID matches pattern `SPEC-\d{3,}-.+` or `ADR-\d{3,}-.+` |
| valid-status | Error | Status is one of: draft, review, approved, implemented, deprecated, superseded |
| valid-type | Error | Type is one of: feature, api, architecture, process, data, security |
| valid-version | Warning | Version follows semantic versioning |
| valid-date | Error | Dates are valid ISO 8601 format |
| valid-author | Warning | Author format matches `@username` |

### Content Validation

| Rule | Severity | Description |
|------|----------|-------------|
| required-sections | Error | All required sections present per type |
| section-order | Warning | Sections follow recommended order |
| max-line-length | Warning | Lines don't exceed configured max (default 120) |
| no-forbidden-patterns | Warning | No TODO/FIXME/XXX in approved specs |
| heading-hierarchy | Warning | Proper heading hierarchy (h1 → h2 → h3) |

### Cross-Reference Validation

| Rule | Severity | Description |
|------|----------|-------------|
| valid-depends-on | Error | All depends_on specs exist |
| valid-implements | Error | All implements specs exist |
| valid-supersedes | Error | All supersedes specs exist |
| valid-related | Warning | All related specs exist |
| no-circular-deps | Error | No circular dependencies in depends_on |
| link-integrity | Error | All [[wiki-links]] resolve to existing specs |

### Type-Specific Validation

#### API Specifications
- OpenAPI/AsyncAPI examples are valid
- All endpoints have descriptions
- Required parameters documented
- Response codes documented

#### Architecture Specifications
- Decision context present
- Alternatives considered
- Consequences documented
- Links to related ADRs

#### Security Specifications
- Threat model present
- Mitigations for each threat
- Compliance references

## Auto-Fix Capabilities

With `--fix` flag, automatically corrects:
- Trailing whitespace
- Line ending normalization (LF)
- Frontmatter field ordering
- Missing updated date (sets to today)
- Heading hierarchy (adds missing h1)
- Sort tags alphabetically
- Remove duplicate dependencies

## Output Formats

### Text (Default)
```
Validating specs/001-user-auth-api.md ✓
Validating specs/002-user-profile-api.md ✗
  ERROR: Missing required field 'version' in frontmatter
  WARNING: Line 45 exceeds 120 characters
  ERROR: Broken reference: SPEC-999 in depends_on

Summary: 1 passed, 1 failed, 2 errors, 1 warning
```

### JSON
```json
{
  "summary": {
    "total": 2,
    "passed": 1,
    "failed": 1,
    "errors": 2,
    "warnings": 1
  },
  "results": [
    {
      "file": "specs/001-user-auth-api.md",
      "valid": true,
      "issues": []
    },
    {
      "file": "specs/002-user-profile-api.md",
      "valid": false,
      "issues": [
        {
          "severity": "error",
          "rule": "required-fields",
          "message": "Missing required field 'version' in frontmatter",
          "line": 1
        }
      ]
    }
  ]
}
```

### JUnit XML
For CI/CD integration with test reporters.

## Configuration

Validation rules configured in `spec-kit.config.yaml`:

```yaml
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
    feature: [overview, requirements, testing]
    api: [overview, endpoints, data-models, security]
    architecture: [context, decision, consequences]
  max_line_length: 120
  forbidden_patterns:
    - "TODO:"
    - "FIXME:"
    - "XXX:"
  id_pattern: "^(SPEC|ADR)-\\d{3,}-.+$"
```

## Exit Codes

| Code | Meaning |
|------|---------|
| 0 | All validations passed |
| 1 | Validation errors found |
| 2 | Invalid arguments or configuration |
| 3 | File/system error |

## Implementation

```javascript
// spec-validate.js
const fs = require('fs');
const path = require('path');
const glob = require('glob');
const yaml = require('js-yaml');

class SpecValidator {
  constructor(config) {
    this.config = config;
    this.results = [];
  }

  validateAll() {
    const files = glob.sync('specs/**/*.md');
    files.forEach(file => this.validateFile(file));
    return this.generateReport();
  }

  validateFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const { frontmatter, body } = this.parseFrontmatter(content);
    
    const issues = [];
    
    // Frontmatter validation
    issues.push(...this.validateFrontmatter(frontmatter, filePath));
    
    // Content validation
    issues.push(...this.validateContent(body, frontmatter.type, filePath));
    
    // Cross-reference validation
    issues.push(...this.validateReferences(frontmatter, filePath));
    
    // Type-specific validation
    issues.push(...this.validateTypeSpecific(body, frontmatter.type, filePath));
    
    this.results.push({ file: filePath, valid: issues.filter(i => i.severity === 'error').length === 0, issues });
  }

  validateFrontmatter(fm, filePath) {
    const issues = [];
    
    // Required fields
    this.config.validation.required_frontmatter.forEach(field => {
      if (!fm[field]) {
        issues.push({ severity: 'error', rule: 'required-fields', message: `Missing required field '${field}'`, line: 1 });
      }
    });
    
    // ID format
    if (fm.id && !new RegExp(this.config.validation.id_pattern).test(fm.id)) {
      issues.push({ severity: 'error', rule: 'valid-id-format', message: `Invalid ID format: ${fm.id}`, line: 1 });
    }
    
    // Status validation
    const validStatuses = ['draft', 'review', 'approved', 'implemented', 'deprecated', 'superseded'];
    if (fm.status && !validStatuses.includes(fm.status)) {
      issues.push({ severity: 'error', rule: 'valid-status', message: `Invalid status: ${fm.status}`, line: 1 });
    }
    
    // Date validation
    ['created', 'updated'].forEach(dateField => {
      if (fm[dateField] && !/^\d{4}-\d{2}-\d{2}$/.test(fm[dateField])) {
        issues.push({ severity: 'error', rule: 'valid-date', message: `Invalid date format for ${dateField}: ${fm[dateField]}`, line: 1 });
      }
    });
    
    return issues;
  }
}
```

## Related Skills

- [[spec-create]] - Create specifications that pass validation
- [[spec-link]] - Fix broken cross-references
- [[spec-review]] - Review validated specifications
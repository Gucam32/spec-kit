---
name: spec-migrate
description: Migrate specifications between versions/formats
---

# spec-migrate Skill

Migrate specifications between versions/formats.

## Usage

```
/spec-migrate <from-version> <to-version> [--spec=<spec-path>] [--all] [--dry-run] [--backup] [--transform=<transform-script>]
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| from-version | string | Yes | - | Source version/format |
| to-version | string | Yes | - | Target version/format |
| --spec | string | No | - | Specific specification to migrate |
| --all | boolean | No | false | Migrate all specifications |
| --dry-run | boolean | No | false | Show changes without applying |
| --backup | boolean | No | true | Create backup before migration |
| --transform | string | No | - | Custom transform script |

## Version Migrations

### 1.0 → 2.0 (Major Version)

Changes:
- Frontmatter: `version` field now required
- New required field: `updated` date
- `tags` field now array (was comma-separated string)
- `related` field added
- Status values: `superseded` added

```bash
/spec-migrate 1.0 2.0 --all --backup
```

### Markdown → AsciiDoc

```bash
/spec-migrate markdown asciidoc --all
```

### Custom Format → Spec Kit

```bash
/spec-migrate custom speckit --transform=scripts/custom-to-speckit.js --all
```

## Transform Scripts

### Built-in Transforms

| Transform | Description |
|-----------|-------------|
| `version-bump` | Update spec version |
| `frontmatter-normalize` | Normalize frontmatter fields |
| `tags-to-array` | Convert comma-separated tags to array |
| `add-missing-fields` | Add required fields with defaults |
| `status-migrate` | Migrate old status values |
| `link-normalize` | Normalize link formats |

### Custom Transform Script

```javascript
// scripts/custom-transform.js
module.exports = function transform(spec, options) {
  // spec = { frontmatter, body, file }
  // options = { fromVersion, toVersion, config }
  
  // Example: Add new field
  if (!spec.frontmatter.reviewers) {
    spec.frontmatter.reviewers = [];
  }
  
  // Example: Update status mapping
  const statusMap = {
    'in-progress': 'draft',
    'under-review': 'review',
    'accepted': 'approved',
    'done': 'implemented',
    'archived': 'deprecated'
  };
  
  if (statusMap[spec.frontmatter.status]) {
    spec.frontmatter.status = statusMap[spec.frontmatter.status];
  }
  
  // Example: Extract endpoints to structured format
  if (spec.frontmatter.type === 'api' && !spec.frontmatter.endpoints) {
    spec.frontmatter.endpoints = extractEndpoints(spec.body);
  }
  
  return spec;
};

function extractEndpoints(body) {
  const endpoints = [];
  const regex = /### (GET|POST|PUT|PATCH|DELETE)\s+(\S+)/g;
  let match;
  while ((match = regex.exec(body)) !== null) {
    endpoints.push({
      method: match[1],
      path: match[2]
    });
  }
  return endpoints;
}
```

## Migration Process

### 1. Analysis Phase
- Scans all specs for version/format
- Identifies migration requirements
- Reports incompatible specs

### 2. Backup Phase
- Creates timestamped backup in `.spec-backups/`
- Preserves original files

### 3. Transform Phase
- Applies transforms in order
- Validates each transformed spec
- Reports errors/warnings

### 4. Validation Phase
- Runs validation on migrated specs
- Checks cross-references
- Generates migration report

### 5. Verification Phase
- Compares before/after
- Ensures no data loss
- Updates index

## Migration Report

```
=== SPEC MIGRATION REPORT ===
From: 1.0
To: 2.0
Timestamp: 2026-01-15T10:30:00Z
Backup: .spec-backups/2026-01-15T10-30-00Z/

SPECS PROCESSED: 15
SUCCESS: 13
WARNINGS: 2
ERRORS: 0

DETAILS:
  SPEC-001: ✓ Migrated (version bumped, tags normalized)
  SPEC-002: ✓ Migrated (added updated field)
  SPEC-003: ⚠ Warning: Missing author field (set to @unknown)
  SPEC-004: ⚠ Warning: Old status 'in-progress' → 'draft'
  SPEC-005: ✓ Migrated (added reviewers array)
  ...

BACKUP LOCATION: .spec-backups/2026-01-15T10-30-00Z/
```

## Rollback

```bash
# Restore from backup
/spec-migrate --rollback .spec-backups/2026-01-15T10-30-00Z/

# Or manual
cp -r .spec-backups/2026-01-15T10-30-00Z/specs/* specs/
```

## Implementation

```javascript
// spec-migrate.js
const fs = require('fs');
const path = require('path');
const glob = require('glob');
const yaml = require('js-yaml');

class SpecMigrator {
  constructor(specDir = 'specs', config = {}) {
    this.specDir = specDir;
    this.config = config;
    this.transforms = this.loadBuiltinTransforms();
  }

  loadBuiltinTransforms() {
    return {
      'version-bump': this.transformVersionBump.bind(this),
      'frontmatter-normalize': this.transformFrontmatterNormalize.bind(this),
      'tags-to-array': this.transformTagsToArray.bind(this),
      'add-missing-fields': this.transformAddMissingFields.bind(this),
      'status-migrate': this.transformStatusMigrate.bind(this),
      'link-normalize': this.transformLinkNormalize.bind(this)
    };
  }

  async migrate(fromVersion, toVersion, options = {}) {
    const specs = options.all 
      ? this.getAllSpecs() 
      : [this.loadSpec(options.spec)];

    // Create backup
    if (options.backup !== false) {
      this.createBackup(specs);
    }

    // Determine transforms needed
    const transforms = this.getTransformsForVersion(fromVersion, toVersion);
    
    // Add custom transform if provided
    if (options.transform) {
      const customTransform = require(path.resolve(options.transform));
      transforms.push({ name: 'custom', fn: customTransform });
    }

    const results = [];

    for (const spec of specs) {
      const result = await this.migrateSpec(spec, transforms, options);
      results.push(result);
    }

    this.printReport(results, fromVersion, toVersion);
    return results;
  }

  getTransformsForVersion(from, to) {
    const transforms = [];
    
    // Version-specific transforms
    if (this.compareVersions(from, '1.0') < 0 && this.compareVersions(to, '2.0') >= 0) {
      transforms.push(
        { name: 'version-bump', fn: this.transforms['version-bump'] },
        { name: 'add-missing-fields', fn: this.transforms['add-missing-fields'] },
        { name: 'tags-to-array', fn: this.transforms['tags-to-array'] },
        { name: 'status-migrate', fn: this.transforms['status-migrate'] }
      );
    }

    // Always normalize
    transforms.push(
      { name: 'frontmatter-normalize', fn: this.transforms['frontmatter-normalize'] },
      { name: 'link-normalize', fn: this.transforms['link-normalize'] }
    );

    return transforms;
  }

  async migrateSpec(spec, transforms, options) {
    let currentSpec = { ...spec };
    const warnings = [];
    const errors = [];

    for (const transform of transforms) {
      try {
        if (options.dryRun) {
          // Simulate transform
          const simulated = transform.fn({ ...currentSpec }, { dryRun: true });
          console.log(`  [${transform.name}] Would apply to ${spec.frontmatter.id}`);
        } else {
          currentSpec = transform.fn(currentSpec, { config: this.config });
        }
      } catch (e) {
        errors.push({ transform: transform.name, error: e.message });
      }
    }

    // Validate after transforms
    if (!options.dryRun && errors.length === 0) {
      const validation = this.validateSpec(currentSpec);
      if (!validation.valid) {
        errors.push(...validation.errors);
      }
      warnings.push(...validation.warnings);
    }

    // Write if not dry run
    if (!options.dryRun && errors.length === 0) {
      this.writeSpec(currentSpec);
    }

    return {
      id: spec.frontmatter.id,
      success: errors.length === 0,
      warnings,
      errors,
      spec: currentSpec
    };
  }

  // Built-in transforms
  transformVersionBump(spec) {
    spec.frontmatter.version = spec.frontmatter.version || '1.0.0';
    return spec;
  }

  transformFrontmatterNormalize(spec) {
    // Ensure field order
    const order = ['id', 'title', 'type', 'status', 'version', 'author', 'created', 'updated', 'tags', 'depends_on', 'implements', 'supersedes', 'related', 'reviewers'];
    const normalized = {};
    order.forEach(key => {
      if (spec.frontmatter[key] !== undefined) {
        normalized[key] = spec.frontmatter[key];
      }
    });
    // Add remaining fields
    Object.keys(spec.frontmatter).forEach(key => {
      if (!order.includes(key)) {
        normalized[key] = spec.frontmatter[key];
      }
    });
    spec.frontmatter = normalized;
    return spec;
  }

  transformTagsToArray(spec) {
    if (typeof spec.frontmatter.tags === 'string') {
      spec.frontmatter.tags = spec.frontmatter.tags.split(',').map(t => t.trim());
    }
    if (!Array.isArray(spec.frontmatter.tags)) {
      spec.frontmatter.tags = [];
    }
    return spec;
  }

  transformAddMissingFields(spec) {
    const defaults = {
      version: '1.0.0',
      status: 'draft',
      tags: [],
      depends_on: [],
      implements: [],
      supersedes: [],
      related: [],
      reviewers: [],
      updated: new Date().toISOString().split('T')[0]
    };

    Object.entries(defaults).forEach(([key, value]) => {
      if (spec.frontmatter[key] === undefined) {
        spec.frontmatter[key] = value;
      }
    });

    return spec;
  }

  transformStatusMigrate(spec) {
    const statusMap = {
      'in-progress': 'draft',
      'in_progress': 'draft',
      'under-review': 'review',
      'under_review': 'review',
      'accepted': 'approved',
      'done': 'implemented',
      'complete': 'implemented',
      'archived': 'deprecated',
      'obsolete': 'deprecated'
    };

    if (statusMap[spec.frontmatter.status]) {
      spec.frontmatter.status = statusMap[spec.frontmatter.status];
    }

    return spec;
  }

  transformLinkNormalize(spec) {
    const linkFields = ['depends_on', 'implements', 'supersedes', 'related'];
    
    linkFields.forEach(field => {
      if (Array.isArray(spec.frontmatter[field])) {
        spec.frontmatter[field] = spec.frontmatter[field]
          .map(id => id.trim().toUpperCase())
          .filter((id, i, arr) => arr.indexOf(id) === i)
          .sort();
      }
    });

    return spec;
  }

  createBackup(specs) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupDir = path.join('.spec-backups', timestamp);
    fs.mkdirSync(backupDir, { recursive: true });

    specs.forEach(spec => {
      const relPath = path.relative(this.specDir, spec.file);
      const backupPath = path.join(backupDir, relPath);
      fs.mkdirSync(path.dirname(backupPath), { recursive: true });
      fs.copyFileSync(spec.file, backupPath);
    });

    console.log(`Backup created: ${backupDir}`);
    return backupDir;
  }

  rollback(backupDir) {
    const files = glob.sync(`${backupDir}/**/*.md`);
    files.forEach(file => {
      const relPath = path.relative(backupDir, file);
      const targetPath = path.join(this.specDir, relPath);
      fs.mkdirSync(path.dirname(targetPath), { recursive: true });
      fs.copyFileSync(file, targetPath);
    });
    console.log(`Restored from ${backupDir}`);
  }
}
```

## Related Skills

- [[spec-validate]] - Validate after migration
- [[spec-index]] - Rebuild index after migration
- [[spec-link]] - Verify links after migration
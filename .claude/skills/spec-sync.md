---
name: spec-sync
description: Synchronize specifications with implementation
---

# spec-sync Skill

Synchronize specifications with implementation.

## Usage

```
/spec-sync [--direction=spec-to-code|code-to-spec] [--spec=<spec-path>] [--dry-run] [--force] [--report]
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| --direction | string | No | spec-to-code | Sync direction |
| --spec | string | No | - | Specific specification to sync |
| --dry-run | boolean | No | false | Show changes without applying |
| --force | boolean | No | false | Overwrite local changes |
| --report | boolean | No | false | Generate drift report |

## Directions

### spec-to-code
Pushes specification changes to implementation:
- Updates API route handlers
- Generates data model classes
- Creates test stubs
- Updates configuration

### code-to-spec
Extracts specifications from implementation:
- Parses code annotations
- Generates API contracts from routes
- Extracts data models from classes
- Updates spec frontmatter

## Code Annotations

Use these patterns in code for code-to-spec sync:

```typescript
// @spec: SPEC-001
// @implements: FR-001, FR-002
export async function registerUser(req: Request, res: Response) {
  // @endpoint: POST /api/auth/register
  // @summary: Register new user
  // @requestBody: RegisterRequest
  // @response: 201 User, 400 ValidationError
}
```

```python
# @spec: SPEC-001
# @implements: FR-001
class User(BaseModel):
    # @field: id:uuid:User ID
    # @field: email:email:User email
    id: UUID
    email: EmailStr
    created_at: datetime
```

```go
// @spec: SPEC-001
// @implements: FR-001
// @endpoint: POST /api/auth/register
// @summary: Register new user
func RegisterUser(c *gin.Context) {
    // ...
}
```

## What It Does

### spec-to-code
1. Parses specification for endpoints, models, requirements
2. Compares with existing implementation
3. Generates/updates implementation files
4. Preserves custom code in protected regions

### code-to-spec
1. Scans code directories for annotations
2. Extracts endpoints, models, requirements
3. Updates or creates specification files
4. Maintains spec versioning

## Drift Detection

Reports differences between spec and code:

| Drift Type | Description | Severity |
|------------|-------------|----------|
| missing-endpoint | Endpoint in spec not in code | Error |
| extra-endpoint | Endpoint in code not in spec | Warning |
| signature-mismatch | Parameter/response mismatch | Error |
| model-mismatch | Data model field differences | Error |
| missing-tests | Required tests not implemented | Warning |
| outdated-spec | Spec older than code changes | Warning |

## Configuration

In `spec-kit.config.yaml`:

```yaml
sync:
  code_directories:
    - "src"
    - "tests"
  annotation_patterns:
    - "@spec:"
    - "@implements:"
    - "@endpoint:"
    - "@field:"
  protected_regions:
    - "// SPEC-SYNC:PROTECTED-START"
    - "// SPEC-SYNC:PROTECTED-END"
  preserve_custom_code: true
  generate_tests: true
  test_patterns:
    - "*.test.ts"
    - "*_test.go"
```

## Protected Regions

Wrap custom code to prevent overwrite:

```typescript
// @spec: SPEC-001
export async function login(req: Request, res: Response) {
  // SPEC-SYNC:PROTECTED-START
  // Custom validation logic
  if (!validateCustomRules(req.body)) {
    return res.status(400).json({ error: 'Custom validation failed' });
  }
  // SPEC-SYNC:PROTECTED-END
  
  // Generated code below
  const user = await authenticate(req.body);
  // ...
}
```

## Example

```bash
# Check for drift (dry run)
/spec-sync --dry-run --report

# Push spec changes to code
/spec-sync --direction=spec-to-code --spec=specs/001-user-auth-api.md

# Pull code changes to spec
/spec-sync --direction=code-to-spec

# Force sync (overwrite)
/spec-sync --direction=spec-to-code --force
```

## Drift Report Format

```
=== SPEC SYNC DRIFT REPORT ===
Spec: SPEC-001 (User Authentication API)
Direction: spec-to-code
Timestamp: 2026-01-15T10:30:00Z

DRIFT DETECTED (3 issues):

1. ERROR: Missing endpoint in code
   Spec: POST /api/auth/refresh
   Code: NOT FOUND
   Action: Generate route handler

2. ERROR: Model field mismatch
   Spec: User.role (required)
   Code: User.role (optional)
   Action: Update code model

3. WARNING: Extra endpoint in code
   Spec: NOT FOUND
   Code: DELETE /api/auth/sessions
   Action: Add to spec or remove from code

FILES TO MODIFY:
  - src/routes/auth.ts (2 changes)
  - src/models/user.ts (1 change)
  - tests/auth.test.ts (1 new test)

Run with --force to apply changes.
```

## Implementation

```javascript
// spec-sync.js
const fs = require('fs');
const path = require('path');
const glob = require('glob');
const yaml = require('js-yaml');

class SpecSyncer {
  constructor(config = {}) {
    this.config = config;
    this.codeDirs = config.code_directories || ['src'];
    this.annotationPatterns = config.annotation_patterns || ['@spec:', '@implements:'];
    this.protectedStart = config.protected_regions?.[0] || '// SPEC-SYNC:PROTECTED-START';
    this.protectedEnd = config.protected_regions?.[1] || '// SPEC-SYNC:PROTECTED-END';
  }

  async sync(direction, specPath = null, options = {}) {
    const specs = specPath ? [this.loadSpec(specPath)] : this.loadAllSpecs();
    
    for (const spec of specs) {
      if (direction === 'spec-to-code') {
        await this.syncSpecToCode(spec, options);
      } else {
        await this.syncCodeToSpec(spec, options);
      }
    }
  }

  async syncSpecToCode(spec, options) {
    const drift = this.detectDrift(spec);
    
    if (options.dryRun) {
      this.printDriftReport(spec, drift);
      return;
    }

    // Generate implementation files
    await this.generateRoutes(spec, drift);
    await this.generateModels(spec, drift);
    await this.generateTests(spec, drift);
    await this.updateConfig(spec, drift);
    
    console.log(`Synced ${spec.frontmatter.id} to code`);
  }

  async syncCodeToSpec(spec, options) {
    const annotations = this.extractAnnotations();
    const extracted = this.buildSpecFromAnnotations(annotations);
    
    if (options.dryRun) {
      this.printExtractedSpec(extracted);
      return;
    }

    // Update spec with extracted info
    this.updateSpecFromExtracted(spec, extracted);
    this.writeSpec(spec);
    
    console.log(`Synced code to ${spec.frontmatter.id}`);
  }

  detectDrift(spec) {
    const drift = {
      missingEndpoints: [],
      extraEndpoints: [],
      signatureMismatches: [],
      modelMismatches: [],
      missingTests: []
    };

    // Get spec endpoints
    const specEndpoints = this.parseEndpoints(spec.body);
    
    // Get code endpoints
    const codeEndpoints = this.extractCodeEndpoints();

    // Compare
    specEndpoints.forEach(se => {
      const ce = codeEndpoints.find(c => c.path === se.path && c.method === se.method);
      if (!ce) {
        drift.missingEndpoints.push(se);
      } else if (!this.signaturesMatch(se, ce)) {
        drift.signatureMismatches.push({ spec: se, code: ce });
      }
    });

    codeEndpoints.forEach(ce => {
      const se = specEndpoints.find(s => s.path === ce.path && s.method === ce.method);
      if (!se) {
        drift.extraEndpoints.push(ce);
      }
    });

    // Compare models
    const specModels = this.parseDataModels(spec.body);
    const codeModels = this.extractCodeModels();
    
    // ... model comparison logic

    return drift;
  }

  extractAnnotations() {
    const annotations = [];
    
    this.codeDirs.forEach(dir => {
      const files = glob.sync(`${dir}/**/*`);
      files.forEach(file => {
        if (!fs.statSync(file).isFile()) return;
        const content = fs.readFileSync(file, 'utf8');
        const lines = content.split('\n');
        
        lines.forEach((line, i) => {
          this.annotationPatterns.forEach(pattern => {
            if (line.includes(pattern)) {
              annotations.push({
                file,
                line: i + 1,
                pattern,
                text: line.trim()
              });
            }
          });
        });
      });
    });

    return annotations;
  }

  buildSpecFromAnnotations(annotations) {
    const spec = {
      endpoints: [],
      models: [],
      requirements: []
    };

    annotations.forEach(a => {
      if (a.text.includes('@endpoint:')) {
        spec.endpoints.push(this.parseEndpointAnnotation(a));
      } else if (a.text.includes('@field:')) {
        spec.models.push(this.parseFieldAnnotation(a));
      } else if (a.text.includes('@implements:')) {
        spec.requirements.push(this.parseImplementsAnnotation(a));
      }
    });

    return spec;
  }

  parseEndpointAnnotation(annotation) {
    // @endpoint: POST /api/auth/register
    const match = annotation.text.match(/@endpoint:\s*(\w+)\s+(\S+)/);
    return {
      method: match?.[1],
      path: match?.[2],
      file: annotation.file,
      line: annotation.line
    };
  }

  generateRoutes(spec, drift) {
    // Generate route handlers for missing endpoints
    drift.missingEndpoints.forEach(endpoint => {
      const routeCode = this.generateRouteHandler(spec, endpoint);
      const filePath = this.getRouteFilePath(spec, endpoint);
      
      if (options.dryRun) {
        console.log(`Would create: ${filePath}`);
        return;
      }
      
      fs.mkdirSync(path.dirname(filePath), { recursive: true });
      fs.writeFileSync(filePath, routeCode);
    });
  }

  generateRouteHandler(spec, endpoint) {
    return `// @spec: ${spec.frontmatter.id}
// @implements: ${endpoint.requirementId || 'auto-generated'}
// @endpoint: ${endpoint.method} ${endpoint.path}
${this.protectedStart}
// Custom implementation here
${this.protectedEnd}

// TODO: Implement ${endpoint.method} ${endpoint.path}
`;
  }
}
```

## Related Skills

- [[spec-generate]] - Generate initial implementation from specs
- [[spec-validate]] - Validate specs before sync
- [[spec-review]] - Review synced implementations
---
name: spec-link
description: Manage cross-references between specifications
---

# spec-link Skill

Manage cross-references between specifications.

## Usage

```
/spec-link <source-spec> <target-spec> [--type=depends|related|supersedes|implements] [--bidirectional] [--validate] [--graph]
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| source-spec | string | Yes | - | Source specification ID or path |
| target-spec | string | Yes | - | Target specification ID or path |
| --type | string | No | related | Link type: depends, related, supersedes, implements |
| --bidirectional | boolean | No | true | Create reverse link automatically |
| --validate | boolean | No | false | Validate all links in project |
| --graph | boolean | No | false | Generate dependency graph |

## Link Types

| Type | Description | Reverse Type | Frontmatter Field |
|------|-------------|--------------|-------------------|
| depends | Source depends on target | implements | depends_on / implements |
| implements | Source implements target | depends | implements / depends_on |
| supersedes | Source replaces target | superseded-by | supersedes / superseded_by |
| related | General relationship | related | related (bidirectional) |

## What It Does

1. **Create Links**: Adds cross-references to both specifications' frontmatter
2. **Validate Links**: Checks all references resolve to existing specs
3. **Generate Graph**: Outputs dependency graph in DOT/GraphViz format
4. **Detect Cycles**: Identifies circular dependencies

## Frontmatter Updates

### depends (unidirectional by default, bidirectional with --bidirectional)
```yaml
# Source spec (SPEC-001)
depends_on: [SPEC-002, SPEC-003]

# Target spec (SPEC-002) - with --bidirectional
implements: [SPEC-001]
```

### supersedes (bidirectional)
```yaml
# New spec (SPEC-005)
supersedes: [SPEC-002]

# Old spec (SPEC-002)
superseded_by: [SPEC-005]
status: superseded
```

### related (always bidirectional)
```yaml
# Both specs
related: [SPEC-001, SPEC-004]
```

## Link Validation

Checks:
- All referenced spec IDs exist
- No circular dependencies in `depends_on`
- Superseded specs have `status: superseded`
- Implementations link to approved specs only

## Dependency Graph Output

```bash
/spec-link --graph --format=dot > deps.dot
/spec-link --graph --format=mermaid > deps.mmd
/spec-link --graph --format=json > deps.json
```

### DOT Format
```dot
digraph specs {
  "SPEC-001" -> "SPEC-002" [label="depends"];
  "SPEC-001" -> "SPEC-003" [label="depends"];
  "SPEC-005" -> "SPEC-002" [label="supersedes", color=red];
  "SPEC-001" -> "SPEC-004" [label="related", style=dashed];
}
```

### Mermaid Format
```mermaid
graph TD
  SPEC-001 -->|depends| SPEC-002
  SPEC-001 -->|depends| SPEC-003
  SPEC-005 -->|supersedes| SPEC-002
  SPEC-001 -.->|related| SPEC-004
```

## Implementation

```javascript
// spec-link.js
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const glob = require('glob');

class SpecLinker {
  constructor(specDir = 'specs') {
    this.specDir = specDir;
    this.specs = this.loadAllSpecs();
  }

  loadAllSpecs() {
    const files = glob.sync(`${this.specDir}/**/*.md`);
    const specs = {};
    files.forEach(file => {
      const content = fs.readFileSync(file, 'utf8');
      const { frontmatter } = this.parseFrontmatter(content);
      if (frontmatter.id) {
        specs[frontmatter.id] = { file, frontmatter, content };
      }
    });
    return specs;
  }

  parseFrontmatter(content) {
    const match = content.match(/^---\n([\s\S]*?)\n---/);
    if (!match) return { frontmatter: {}, body: content };
    const frontmatter = yaml.load(match[1]);
    const body = content.slice(match[0].length).trim();
    return { frontmatter, body };
  }

  link(sourceId, targetId, type, bidirectional = true) {
    const source = this.specs[sourceId];
    const target = this.specs[targetId];

    if (!source || !target) {
      throw new Error(`Spec not found: ${!source ? sourceId : targetId}`);
    }

    // Update source
    this.updateLinks(source, targetId, type, true);
    
    // Update target (reverse link)
    if (bidirectional) {
      const reverseType = this.getReverseType(type);
      this.updateLinks(target, sourceId, reverseType, false);
    }

    // Write changes
    this.writeSpec(source);
    if (bidirectional) this.writeSpec(target);

    console.log(`Linked ${sourceId} --[${type}]--> ${targetId}`);
  }

  updateLinks(spec, targetId, type, isSource) {
    const field = this.getFieldForType(type);
    if (!spec.frontmatter[field]) spec.frontmatter[field] = [];
    if (!spec.frontmatter[field].includes(targetId)) {
      spec.frontmatter[field].push(targetId);
      spec.frontmatter[field].sort();
    }
    spec.frontmatter.updated = new Date().toISOString().split('T')[0];
  }

  getFieldForType(type) {
    const map = {
      depends: 'depends_on',
      implements: 'implements',
      supersedes: 'supersedes',
      'superseded-by': 'superseded_by',
      related: 'related'
    };
    return map[type] || 'related';
  }

  getReverseType(type) {
    const map = {
      depends: 'implements',
      implements: 'depends',
      supersedes: 'superseded-by',
      'superseded-by': 'supersedes',
      related: 'related'
    };
    return map[type] || 'related';
  }

  validateAll() {
    const errors = [];
    const warnings = [];

    Object.values(this.specs).forEach(spec => {
      ['depends_on', 'implements', 'supersedes', 'superseded_by', 'related'].forEach(field => {
        (spec.frontmatter[field] || []).forEach(ref => {
          if (!this.specs[ref]) {
            errors.push(`${spec.frontmatter.id}: Broken ${field} reference to ${ref}`);
          }
        });
      });

      // Check circular dependencies
      if (this.hasCircularDependency(spec.frontmatter.id)) {
        errors.push(`${spec.frontmatter.id}: Circular dependency detected`);
      }

      // Check superseded status
      if (spec.frontmatter.supersedes && spec.frontmatter.status !== 'superseded') {
        warnings.push(`${spec.frontmatter.id}: Supersedes other specs but status is not 'superseded'`);
      }
    });

    return { errors, warnings };
  }

  hasCircularDependency(specId, visited = new Set(), path = []) {
    if (visited.has(specId)) return true;
    if (path.includes(specId)) return true;
    
    visited.add(specId);
    const spec = this.specs[specId];
    if (!spec) return false;

    const deps = spec.frontmatter.depends_on || [];
    for (const dep of deps) {
      if (this.hasCircularDependency(dep, visited, [...path, specId])) {
        return true;
      }
    }
    return false;
  }

  generateGraph(format = 'dot') {
    let output = '';
    
    if (format === 'dot') {
      output = 'digraph specs {\n  rankdir=LR;\n  node [shape=box];\n';
      Object.values(this.specs).forEach(spec => {
        const id = spec.frontmatter.id;
        const status = spec.frontmatter.status;
        const color = this.getStatusColor(status);
        output += `  "${id}" [fillcolor="${color}", style=filled];\n`;
      });
      Object.values(this.specs).forEach(spec => {
        const id = spec.frontmatter.id;
        (spec.frontmatter.depends_on || []).forEach(dep => {
          output += `  "${id}" -> "${dep}" [label="depends"];\n`;
        });
        (spec.frontmatter.supersedes || []).forEach(sup => {
          output += `  "${id}" -> "${sup}" [label="supersedes", color=red];\n`;
        });
        (spec.frontmatter.related || []).forEach(rel => {
          output += `  "${id}" -> "${rel}" [label="related", style=dashed];\n`;
        });
      });
      output += '}';
    }
    
    return output;
  }

  getStatusColor(status) {
    const colors = {
      draft: '#fff3cd',
      review: '#cce5ff',
      approved: '#d4edda',
      implemented: '#c3e6cb',
      deprecated: '#f8d7da',
      superseded: '#f5c6cb'
    };
    return colors[status] || '#ffffff';
  }

  writeSpec(spec) {
    const frontmatterYaml = yaml.dump(spec.frontmatter);
    const content = `---\n${frontmatterYaml}---\n\n${spec.body}`;
    fs.writeFileSync(spec.file, content);
  }
}
```

## Related Skills

- [[spec-create]] - Creates specs with initial links
- [[spec-validate]] - Validates link integrity
- [[spec-index]] - Maintains link index for searching
---
name: spec-index
description: Build and maintain specification indexes
---

# spec-index Skill

Build and maintain specification indexes.

## Usage

```
/spec-index [--rebuild] [--format=json|yaml|graphql|sqlite] [--output=<file>] [--watch]
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| --rebuild | boolean | No | false | Force full rebuild |
| --format | string | No | json | Output format |
| --output | string | No | .spec-index.json | Output file path |
| --watch | boolean | No | false | Watch for changes |

## Index Structure

### JSON Format (Default)
```json
{
  "version": 1,
  "updated": "2026-01-15T10:30:00Z",
  "specs": {
    "SPEC-001": {
      "id": "SPEC-001",
      "title": "User Authentication API",
      "type": "api",
      "status": "approved",
      "version": "1.0.0",
      "author": "@user",
      "created": "2026-01-10",
      "updated": "2026-01-15",
      "tags": ["auth", "api", "security"],
      "depends_on": [],
      "implements": [],
      "supersedes": [],
      "related": ["SPEC-002"],
      "reviewers": ["@reviewer1"],
      "file": "specs/001-user-auth-api.md",
      "sections": ["overview", "requirements", "endpoints", "data-models", "security", "testing"],
      "endpoints": [
        {"method": "POST", "path": "/api/auth/register"},
        {"method": "POST", "path": "/api/auth/login"}
      ],
      "dataModels": ["User", "Token", "RegisterRequest"]
    }
  },
  "indexes": {
    "byType": {
      "api": ["SPEC-001", "SPEC-002"],
      "feature": ["SPEC-003"],
      "architecture": ["SPEC-004"]
    },
    "byStatus": {
      "draft": ["SPEC-003"],
      "review": [],
      "approved": ["SPEC-001", "SPEC-002"],
      "implemented": ["SPEC-004"],
      "deprecated": [],
      "superseded": []
    },
    "byTag": {
      "auth": ["SPEC-001"],
      "api": ["SPEC-001", "SPEC-002"],
      "security": ["SPEC-001"]
    },
    "byAuthor": {
      "@user": ["SPEC-001", "SPEC-003"]
    }
  },
  "graph": {
    "nodes": ["SPEC-001", "SPEC-002", "SPEC-003"],
    "edges": [
      {"from": "SPEC-003", "to": "SPEC-001", "type": "depends"},
      {"from": "SPEC-003", "to": "SPEC-002", "type": "depends"}
    ]
  }
}
```

### GraphQL Schema
```graphql
type Spec {
  id: ID!
  title: String!
  type: SpecType!
  status: SpecStatus!
  version: String!
  author: String!
  created: String!
  updated: String!
  tags: [String!]!
  dependsOn: [Spec!]!
  implements: [Spec!]!
  supersedes: [Spec!]!
  related: [Spec!]!
  reviewers: [String!]!
  file: String!
  sections: [String!]!
  endpoints: [Endpoint!]!
  dataModels: [DataModel!]!
}

type Endpoint {
  method: String!
  path: String!
  description: String
}

type DataModel {
  name: String!
  fields: [Field!]!
}

type Field {
  name: String!
  type: String!
  description: String
}

enum SpecType {
  FEATURE
  API
  ARCHITECTURE
  PROCESS
  DATA
  SECURITY
}

enum SpecStatus {
  DRAFT
  REVIEW
  APPROVED
  IMPLEMENTED
  DEPRECATED
  SUPERSEDED
}

type Query {
  spec(id: ID!): Spec
  specs(filter: SpecFilter): [Spec!]!
  specsByType(type: SpecType!): [Spec!]!
  specsByStatus(status: SpecStatus!): [Spec!]!
  specsByTag(tag: String!): [Spec!]!
  specsByAuthor(author: String!): [Spec!]!
  dependsOn(id: ID!): [Spec!]!
  implements(id: ID!): [Spec!]!
  related(id: ID!): [Spec!]!
}

input SpecFilter {
  type: SpecType
  status: SpecStatus
  tags: [String!]
  author: String
  since: String
}
```

## What It Does

1. **Scans** all specification files in `specs/` directory
2. **Parses** frontmatter and content
3. **Extracts** structured data (endpoints, models, requirements)
4. **Builds** indexes for fast querying
5. **Generates** dependency graph
6. **Outputs** in requested format

## Query Examples

### CLI Queries
```bash
# Search by type
/spec-index --query 'type=api'

# Search by status
/spec-index --query 'status=approved'

# Search by tag
/spec-index --query 'tag=auth'

# Complex query
/spec-index --query 'type=api AND status=approved AND tag=security'

# Get dependencies
/spec-index --deps SPEC-001

# Get dependents (reverse)
/spec-index --dependents SPEC-001

# Export for GraphQL
/spec-index --format=graphql --output=schema.graphql
```

### Programmatic Access (Node.js)
```javascript
const index = require('./.spec-index.json');

// Find all API specs
const apiSpecs = Object.values(index.specs).filter(s => s.type === 'api');

// Find specs by tag
const authSpecs = index.indexes.byTag.auth || [];

// Get dependency chain
function getDependencies(specId, visited = new Set()) {
  if (visited.has(specId)) return [];
  visited.add(specId);
  const spec = index.specs[specId];
  if (!spec) return [];
  return [specId, ...spec.depends_on.flatMap(id => getDependencies(id, visited))];
}
```

## Implementation

```javascript
// spec-index.js
const fs = require('fs');
const path = require('path');
const glob = require('glob');
const yaml = require('js-yaml');

class SpecIndexer {
  constructor(specDir = 'specs', indexFile = '.spec-index.json') {
    this.specDir = specDir;
    this.indexFile = indexFile;
    this.index = this.loadIndex();
  }

  loadIndex() {
    if (fs.existsSync(this.indexFile)) {
      return JSON.parse(fs.readFileSync(this.indexFile, 'utf8'));
    }
    return this.createEmptyIndex();
  }

  createEmptyIndex() {
    return {
      version: 1,
      updated: null,
      specs: {},
      indexes: {
        byType: {},
        byStatus: {},
        byTag: {},
        byAuthor: {}
      },
      graph: { nodes: [], edges: [] }
    };
  }

  async rebuild() {
    console.log('Rebuilding specification index...');
    
    this.index = this.createEmptyIndex();
    this.index.updated = new Date().toISOString();

    const files = glob.sync(`${this.specDir}/**/*.md`);
    
    for (const file of files) {
      await this.indexFile(file);
    }

    this.buildIndexes();
    this.buildGraph();
    this.saveIndex();
    
    console.log(`Indexed ${Object.keys(this.index.specs).length} specifications`);
  }

  async indexFile(filePath) {
    const content = fs.readFileSync(filePath, 'utf8');
    const { frontmatter, body } = this.parseFrontmatter(content);
    
    if (!frontmatter.id) {
      console.warn(`Skipping ${filePath}: No ID in frontmatter`);
      return;
    }

    const specEntry = {
      id: frontmatter.id,
      title: frontmatter.title,
      type: frontmatter.type,
      status: frontmatter.status,
      version: frontmatter.version,
      author: frontmatter.author,
      created: frontmatter.created,
      updated: frontmatter.updated,
      tags: frontmatter.tags || [],
      depends_on: frontmatter.depends_on || [],
      implements: frontmatter.implements || [],
      supersedes: frontmatter.supersedes || [],
      related: frontmatter.related || [],
      reviewers: frontmatter.reviewers || [],
      file: filePath,
      sections: this.extractSections(body),
      endpoints: this.extractEndpoints(body),
      dataModels: this.extractDataModels(body)
    };

    this.index.specs[frontmatter.id] = specEntry;
  }

  parseFrontmatter(content) {
    const match = content.match(/^---\n([\s\S]*?)\n---/);
    if (!match) return { frontmatter: {}, body: content };
    const frontmatter = yaml.load(match[1]);
    const body = content.slice(match[0].length).trim();
    return { frontmatter, body };
  }

  extractSections(body) {
    const sections = [];
    const lines = body.split('\n');
    lines.forEach(line => {
      const match = line.match(/^##\s+(.+)$/);
      if (match) {
        sections.push(match[1].toLowerCase().replace(/\s+/g, '-'));
      }
    });
    return sections;
  }

  extractEndpoints(body) {
    const endpoints = [];
    const regex = /### (GET|POST|PUT|PATCH|DELETE)\s+(\S+)/g;
    let match;
    while ((match = regex.exec(body)) !== null) {
      endpoints.push({
        method: match[1],
        path: match[2],
        description: this.extractDescription(body, match.index)
      });
    }
    return endpoints;
  }

  extractDataModels(body) {
    const models = [];
    const regex = /```(?:json|yaml)\n(\{[\s\S]*?\})\n```/g;
    let match;
    while ((match = regex.exec(body)) !== null) {
      try {
        const obj = JSON.parse(match[1]);
        if (obj.type === 'object' && obj.properties) {
          models.push({
            name: obj.title || 'Model',
            fields: Object.entries(obj.properties).map(([name, def]) => ({
              name,
              type: def.type || 'any',
              description: def.description
            }))
          });
        }
      } catch (e) {
        // Try YAML
        try {
          const obj = yaml.load(match[1]);
          // ... similar processing
        } catch (e2) {}
      }
    }
    return models;
  }

  buildIndexes() {
    Object.values(this.index.specs).forEach(spec => {
      // By type
      if (!this.index.indexes.byType[spec.type]) {
        this.index.indexes.byType[spec.type] = [];
      }
      this.index.indexes.byType[spec.type].push(spec.id);

      // By status
      if (!this.index.indexes.byStatus[spec.status]) {
        this.index.indexes.byStatus[spec.status] = [];
      }
      this.index.indexes.byStatus[spec.status].push(spec.id);

      // By tag
      spec.tags.forEach(tag => {
        if (!this.index.indexes.byTag[tag]) {
          this.index.indexes.byTag[tag] = [];
        }
        this.index.indexes.byTag[tag].push(spec.id);
      });

      // By author
      if (!this.index.indexes.byAuthor[spec.author]) {
        this.index.indexes.byAuthor[spec.author] = [];
      }
      this.index.indexes.byAuthor[spec.author].push(spec.id);
    });
  }

  buildGraph() {
    const nodes = Object.keys(this.index.specs);
    const edges = [];

    nodes.forEach(id => {
      const spec = this.index.specs[id];
      
      spec.depends_on.forEach(dep => {
        edges.push({ from: id, to: dep, type: 'depends' });
      });
      
      spec.implements.forEach(impl => {
        edges.push({ from: id, to: impl, type: 'implements' });
      });
      
      spec.supersedes.forEach(sup => {
        edges.push({ from: id, to: sup, type: 'supersedes' });
      });
      
      spec.related.forEach(rel => {
        edges.push({ from: id, to: rel, type: 'related' });
      });
    });

    this.index.graph = { nodes, edges };
  }

  saveIndex() {
    fs.writeFileSync(this.indexFile, JSON.stringify(this.index, null, 2));
  }

  query(filter) {
    return Object.values(this.index.specs).filter(spec => {
      if (filter.type && spec.type !== filter.type) return false;
      if (filter.status && spec.status !== filter.status) return false;
      if (filter.tags && !filter.tags.some(t => spec.tags.includes(t))) return false;
      if (filter.author && spec.author !== filter.author) return false;
      if (filter.since && spec.updated < filter.since) return false;
      return true;
    });
  }

  getDependencies(specId) {
    const spec = this.index.specs[specId];
    if (!spec) return [];
    return spec.depends_on.map(id => this.index.specs[id]).filter(Boolean);
  }

  getDependents(specId) {
    return Object.values(this.index.specs).filter(s => 
      s.depends_on.includes(specId) || s.implements.includes(specId)
    );
  }

  exportGraphQL() {
    // Generate GraphQL schema file
    const schema = `
${this.generateGraphQLTypes()}

type Query {
  spec(id: ID!): Spec
  specs(filter: SpecFilter): [Spec!]!
  specsByType(type: SpecType!): [Spec!]!
  specsByStatus(status: SpecStatus!): [Spec!]!
  specsByTag(tag: String!): [Spec!]!
  specsByAuthor(author: String!): [Spec!]!
  dependsOn(id: ID!): [Spec!]!
  implements(id: ID!): [Spec!]!
  related(id: ID!): [Spec!]!
}

input SpecFilter {
  type: SpecType
  status: SpecStatus
  tags: [String!]
  author: String
  since: String
}
`;
    return schema;
  }

  generateGraphQLTypes() {
    // Return GraphQL type definitions
    return `...`; // As shown in the GraphQL schema above
  }
}
```

## Watch Mode

```bash
# Run in background, auto-rebuild on changes
/spec-index --watch &

# Or with nodemon
nodemon --watch specs --ext md --exec "/spec-index --rebuild"
```

## Related Skills

- [[spec-link]] - Provides link data for graph
- [[spec-validate]] - Uses index for cross-reference validation
- [[spec-generate]] - Uses index for batch generation
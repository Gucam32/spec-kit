---
name: spec-generate
description: Generate artifacts from specifications
---

# spec-generate Skill

Generate artifacts from specifications.

## Usage

```
/spec-generate <spec-path> [--output=markdown|html|pdf|openapi|asyncapi|code] [--template=<custom-template>] [--format=json|yaml] [--output-dir=./output] [--watch]
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| spec-path | string | Yes | - | Path to specification file |
| --output | string | No | markdown | Output format |
| --template | string | No | default | Custom template file |
| --format | string | No | yaml | Data format for API specs |
| --output-dir | string | No | ./output | Output directory |
| --watch | boolean | No | false | Watch for changes and regenerate |

## Output Formats

| Format | Description | Use Case |
|--------|-------------|----------|
| markdown | Rendered Markdown | Documentation, PRs |
| html | HTML page | Websites, docs |
| pdf | PDF document | Formal specs, reporting |
| openapi | OpenAPI 3.x YAML/JSON | API contracts |
| asyncapi | AsyncAPI 2.x YAML/JSON | Event-driven APIs |
| code | Implementation stubs | Code generation |
| mermaid | Mermaid diagrams | Architecture visuals |
| dot | GraphViz diagrams | Dependency graphs |

## Code Generation Targets

| Target | Description | Template |
|--------|-------------|----------|
| python-fastapi | FastAPI server | templates/code/python-fastapi.hbs |
| python-django | Django REST API | templates/code/python-django.hbs |
| python-flask | Flask API | templates/code/python-flask.hbs |
| typescript-express | Express TS | templates/code/typescript-express.hbs |
| typescript-nestjs | NestJS | templates/code/typescript-nestjs.hbs |
| go-gin | Gin framework | templates/code/go-gin.hbs |
| java-spring | Spring Boot | templates/code/java-spring.hbs |
| rust-rocket | Rocket framework | templates/code/rust-rocket.hbs |
| client-ts | TypeScript client | templates/code/client-ts.hbs |
| client-python | Python client | templates/code/client-python.hbs |
| tests | Test files | templates/code/tests.hbs |

## What It Does

1. Parses specification frontmatter and content
2. Selects appropriate template based on output type
3. Renders output using Handlebars/Mustache templates
4. Writes to output directory with proper naming
5. Validates generated output (where applicable)

## Template Variables

Available in templates:

| Variable | Type | Description |
|----------|------|-------------|
| `spec.frontmatter.id` | string | Specification ID |
| `spec.frontmatter.title` | string | Specification title |
| `spec.frontmatter.type` | string | Specification type |
| `spec.frontmatter.status` | string | Current status |
| `spec.frontmatter.version` | string | Specification version |
| `spec.frontmatter.author` | string | Author name |
| `spec.frontmatter.tags` | array | Specification tags |
| `spec.frontmatter.depends_on` | array | Dependencies |
| `spec.sections` | object | Parsed sections from body |
| `spec.endpoints` | array | API endpoints (for api specs) |
| `spec.dataModels` | array | Data models (for api/data specs) |
| `spec.requirements` | array | Requirements (for feature specs) |

## Example

```bash
# Generate HTML documentation
/spec-generate specs/001-user-auth-api.md --output=html --output-dir=./docs

# Generate OpenAPI spec
/spec-generate specs/user-api --output=openapi --format=yaml

# Generate TypeScript client
/spec-generate specs/user-api --output=code --target=client-ts

# Generate architecture diagram
/spec-generate specs/001-system-architecture.md --output=mermaid
```

## OpenAPI Generation

From an API specification, generates:

```yaml
openapi: 3.0.3
info:
  title: User Authentication API
  version: 1.0.0
  description: |
    Brief description from spec overview.
paths:
  /api/auth/register:
    post:
      summary: Register new user
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/RegisterRequest'
      responses:
        '201':
          description: User created successfully
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
components:
  schemas:
    User:
      type: object
      properties:
        id:
          type: string
          format: uuid
        email:
          type: string
          format: email
```

## Code Generation Example (TypeScript Client)

```typescript
// Generated from spec-generate --output=code --target=client-ts

export interface User {
  /** User ID */
  id: string;
  /** User email address */
  email: string;
  /** Account creation date */
  created_at: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
}

export class UserService {
  /** Register a new user */
  async register(data: RegisterRequest): Promise<User> {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  }

  /** Authenticate user and receive token */
  async login(email: string, password: string): Promise<{ token: string }> {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    return response.json();
  }
}
```

## Implementation

```javascript
// spec-generate.js
const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');
const yaml = require('js-yaml');
const marked = require('marked');
const puppeteer = require('puppeteer');

class SpecGenerator {
  constructor(specDir = 'specs', outputDir = 'output') {
    this.specDir = specDir;
    this.outputDir = outputDir;
    this.templatesDir = 'templates/generation';
    this.registerHelpers();
  }

  registerHelpers() {
    Handlebars.registerHelper('section', function(title, options) {
      return `<h2>${title}</h2>\n${options.fn(this)}`;
    });

    Handlebars.registerHelper('yaml', function(obj) {
      return yaml.dump(obj);
    });

    Handlebars.registerHelper('json', function(obj) {
      return JSON.stringify(obj, null, 2);
    });

    Handlebars.registerHelper('eq', function(a, b, options) {
      return a === b ? options.fn(this) : options.inverse(this);
    });

    Handlebars.registerHelper('gt', function(a, b, options) {
      return a > b ? options.fn(this) : options.inverse(this);
    });

    Handlebars.registerHelper('or', function(a, b) {
      return a || b;
    });
  }

  async generate(specPath, options) {
    const spec = await this.loadSpec(specPath);
    const templateName = options.template || this.getDefaultTemplate(options.output);
    const template = this.loadTemplate(templateName);
    const compiled = Handlebars.compile(template);
    
    const output = compiled({
      spec,
      frontmatter: spec.frontmatter,
      sections: this.parseSections(spec.body),
      endpoints: this.parseEndpoints(spec.body),
      dataModels: this.parseDataModels(spec.body),
      requirements: this.parseRequirements(spec.body)
    });
    
    const outputFile = this.getOutputPath(specPath, options);
    fs.mkdirSync(path.dirname(outputFile), { recursive: true });
    fs.writeFileSync(outputFile, output);
    
    console.log(`Generated: ${outputFile}`);
    return outputFile;
  }

  getDefaultTemplate(outputFormat) {
    const templates = {
      markdown: 'markdown.hbs',
      html: 'html.hbs',
      html-minimal: 'html-minimal.hbs',
      openapi: 'openapi.hbs',
      asyncapi: 'asyncapi.hbs',
      mermaid: 'mermaid.hbs',
      dot: 'dot.hbs'
    };
    return templates[outputFormat] || 'markdown.hbs';
  }

  async generateFromTemplate(specPath, options) {
    const spec = await this.loadSpec(specPath);

    switch (options.output) {
      case 'openapi':
        return this.generateOpenAPI(spec, options);
      case 'asyncapi':
        return this.generateAsyncAPI(spec, options);
      case 'code':
        return this.generateCode(spec, options);
      case 'mermaid':
        return this.generateMermaid(spec, options);
      case 'pdf':
        return this.generatePDF(spec, options);
      default:
        return this.generateHTML(spec, options);
    }
  }

  parseSections(body) {
    const sections = {};
    const lines = body.split('\n');
    let currentSection = null;

    lines.forEach(line => {
      const headingMatch = line.match(/^(#{2,})\s+(.+)$/);
      if (headingMatch) {
        const level = headingMatch[1].length;
        const title = headingMatch[2];
        if (level === 2) {
          currentSection = title.toLowerCase().replace(/\s+/g, '-');
          sections[currentSection] = '';
        } else if (currentSection) {
          sections[currentSection] += line + '\n';
        }
      } else if (currentSection) {
        sections[currentSection] += line + '\n';
      }
    });

    return sections;
  }

  parseEndpoints(body) {
    // Parse endpoints from API spec
    const endpoints = [];
    const endpointRegex = /### (POST|GET|PUT|PATCH|DELETE)\s+(.+?)\n/g;
    let match;

    while ((match = endpointRegex.exec(body)) !== null) {
      endpoints.push({
        method: match[1],
        path: match[2].trim(),
        description: this.parseEndpointDescription(body, match.index, match[0].length)
      });
    }

    return endpoints;
  }

  parseDataModels(body) {
    // Parse data models from code blocks
    const models = [];
    const codeBlockRegex = /```json\n(\{[\s\S]*?\})\n```/g;
    let match;

    while ((match = codeBlockRegex.exec(body)) !== null) {
      try {
        const model = JSON.parse(match[1]);
        models.push(model);
      } catch (e) {
        // Skip invalid JSON
      }
    }

    return models;
  }

  parseRequirements(body) {
    // Parse requirements list
    const requirements = [];
    const lines = body.split('\n');
    let currentCategory = null;

    lines.forEach(line => {
      const categoryMatch = line.match(/^### (.+?) Requirements/);
      if (categoryMatch) {
        currentCategory = categoryMatch[1].toLowerCase();
      }

      const reqMatch = line.match(/^- (FR|NFR)-\d+:\s*(.+)$/);
      if (reqMatch) {
        requirements.push({
          id: currentCategory ? `${currentCategory}-${reqMatch[1]}` : reqMatch[1],
          text: reqMatch[2],
          type: reqMatch[1].startsWith('NFR') ? 'non-functional' : 'functional'
        });
      }
    });

    return requirements;
  }
}
```

## Template Examples

### markdown.hbs
```handlebars
---
{{yaml frontmatter}}
---

# {{frontmatter.title}}

{{sections.overview}}

{{#if sections.requirements}}
## Requirements

{{sections.requirements}}
{{/if}}
```

### openapi.hbs
```handlebars
openapi: 3.0.3
info:
  title: {{frontmatter.title}}
  version: {{frontmatter.version}}
  description: {{stripMarkdown sections.overview}}

paths:
{{#each endpoints}}
  {{{path}}}:
    {{{method.toLowerCase}}}:
      summary: Extracted from spec
      responses:
        '200':
          description: Successful response
{{/each}}
```

## Related Skills

- [[spec-validate]] - Validate generated artifacts
- [[spec-docs]] - Generate full documentation site
- [[spec-sync]] - Sync generated code with implementation
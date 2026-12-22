---
name: spec-docs
description: Generate documentation site from specifications
---

# spec-docs Skill

Generate documentation site from specifications.

## Usage

```
/spec-docs [--output-dir=./docs] [--theme=default|minimal|corporate] [--format=html|mdx|vuepress|docusaurus|gitbook] [--include-drafts] [--generate-api] [--serve] [--port=3000]
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| --output-dir | string | No | ./docs | Output directory |
| --theme | string | No | default | Theme: default, minimal, corporate |
| --format | string | No | html | Output format |
| --include-drafts | boolean | No | false | Include draft specs |
| --generate-api | boolean | No | true | Generate API reference |
| --serve | boolean | No | false | Serve locally |
| --port | number | No | 3000 | Server port |

## Output Formats

| Format | Description | Use Case |
|--------|-------------|----------|
| html | Static HTML site | GitHub Pages, Netlify |
| mdx | MDX files | Next.js, Gatsby |
| vuepress | VuePress site | Vue-based docs |
| docusaurus | Docusaurus site | React-based docs |
| gitbook | GitBook format | GitBook hosting |
| mkdocs | MkDocs site | Python-based docs |

## Themes

### Default
Clean, professional documentation with:
- Sidebar navigation by type/status
- Search functionality
- Dark/light mode
- Responsive design
- API reference section

### Minimal
Lightweight, fast-loading:
- Single-page layout
- Table of contents
- No JavaScript required
- Print-friendly

### Corporate
Enterprise-ready:
- Branding support (logo, colors)
- Version dropdown
- Feedback widgets
- Analytics integration
- Accessibility (WCAG 2.1 AA)

## What It Does

1. **Collects** all specifications from index
2. **Groups** by type, status, tags
3. **Generates** navigation structure
4. **Renders** each spec to HTML/MDX
5. **Creates** API reference from API specs
6. **Builds** search index
7. **Outputs** complete documentation site

## Site Structure

```
docs/
├── index.html                    # Home page
├── specs/                        # Specification pages
│   ├── api/
│   │   ├── index.html            # API specs listing
│   │   └── SPEC-001.html         # Individual spec
│   ├── feature/
│   ├── architecture/
│   └── ...
├── api-reference/                # Generated API docs
│   ├── index.html
│   └── SPEC-001.html
├── guides/                       # Generated guides
│   ├── getting-started.html
│   └── contributing.html
├── search-index.json             # Search index
├── assets/
│   ├── css/
│   ├── js/
│   └── images/
└── _config.yml                   # Site config (for Jekyll/GitHub Pages)
```

## Configuration

In `spec-kit.config.yaml`:

```yaml
docs:
  output_dir: "./docs"
  theme: "default"
  format: "html"
  include_drafts: false
  generate_api_reference: true
  site:
    title: "Project Specifications"
    description: "Technical specifications and architecture decisions"
    logo: "assets/logo.png"
    favicon: "assets/favicon.ico"
    repository_url: "https://github.com/org/repo"
    edit_uri: "blob/main/specs/"
  navigation:
    groups:
      - name: "API Specifications"
        type: "api"
        statuses: ["approved", "implemented"]
      - name: "Feature Specifications"
        type: "feature"
      - name: "Architecture Decisions"
        type: "architecture"
      - name: "Process Documentation"
        type: "process"
  api_reference:
    group_by: "spec"  # or "tag"
    show_examples: true
    show_schemas: true
  theme_options:
    primary_color: "#2563eb"
    secondary_color: "#64748b"
    dark_mode: true
    sidebar_width: "280px"
```

## Home Page Template

```markdown
# {{site.title}}

{{site.description}}

## Quick Links

### 📋 API Specifications
{{#each apiSpecs}}
- [{{title}} ({{id}})]({{url}}) - {{status}}
{{/each}}

### 🏗️ Architecture Decisions
{{#each archSpecs}}
- [{{title}} ({{id}})]({{url}}) - {{status}}
{{/each}}

### 🎯 Feature Specifications
{{#each featureSpecs}}
- [{{title}} ({{id}})]({{url}}) - {{status}}
{{/each}}

## Statistics

- **Total Specs:** {{totalSpecs}}
- **Approved:** {{approvedCount}}
- **Implemented:** {{implementedCount}}
- **In Review:** {{reviewCount}}
- **Draft:** {{draftCount}}

## Recent Updates

{{#each recentSpecs}}
- [{{title}}]({{url}}) - {{date}} by {{author}}
{{/each}}
```

## API Reference Generation

From API specifications, generates:

```
api-reference/
├── index.html                    # API overview
├── authentication/
│   ├── index.html                # Auth API index
│   ├── POST-api-auth-register.html
│   ├── POST-api-auth-login.html
│   └── POST-api-auth-refresh.html
├── users/
│   ├── index.html
│   ├── GET-api-users.html
│   ├── GET-api-users-{id}.html
│   └── PUT-api-users-{id}.html
└── schemas/
    ├── User.html
    ├── Token.html
    └── Error.html
```

Each endpoint page includes:
- Method, path, description
- Request parameters (path, query, body)
- Request/response examples
- Error responses
- Authentication requirements
- Rate limits
- Links to related specs

## Example

```bash
# Generate static HTML site
/spec-docs --output-dir=./docs --theme=default

# Generate for Docusaurus
/spec-docs --format=docusaurus --output-dir=./website/docs

# Generate with drafts
/spec-docs --include-drafts

# Serve locally for preview
/spec-docs --serve --port=3000

# Deploy to GitHub Pages
/spec-docs --format=html --output-dir=./docs
# Then push docs/ to gh-pages branch
```

## GitHub Pages Deployment

```yaml
# .github/workflows/docs.yml
name: Deploy Documentation

on:
  push:
    branches: [main]
    paths:
      - 'specs/**'
      - 'spec-kit.config.yaml'

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Setup Node
        uses: actions/setup-node@v4
        with:
          node-version: '20'
      - name: Install dependencies
        run: npm ci
      - name: Generate docs
        run: npm run spec:docs -- --format=html --output-dir=./docs
      - name: Deploy to GitHub Pages
        uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./docs
```

## Implementation

```javascript
// spec-docs.js
const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');
const yaml = require('js-yaml');
const glob = require('glob');
const marked = require('marked');
const chokidar = require('chokidar');

class SpecDocsGenerator {
  constructor(config = {}) {
    this.config = config;
    this.specIndex = this.loadIndex();
    this.templatesDir = path.join(__dirname, 'templates/docs');
  }

  async generate(options = {}) {
    const outputDir = options.outputDir || this.config.docs?.output_dir || './docs';
    const theme = options.theme || this.config.docs?.theme || 'default';
    const format = options.format || this.config.docs?.format || 'html';
    
    console.log(`Generating documentation in ${format} format...`);
    
    // Prepare data
    const specs = this.getFilteredSpecs(options.includeDrafts);
    const grouped = this.groupSpecs(specs);
    const siteData = this.prepareSiteData(specs, grouped);
    
    // Clean output directory
    if (fs.existsSync(outputDir)) {
      fs.rmSync(outputDir, { recursive: true });
    }
    fs.mkdirSync(outputDir, { recursive: true });
    
    // Generate based on format
    switch (format) {
      case 'html':
        await this.generateHTML(outputDir, theme, siteData, specs);
        break;
      case 'mdx':
        await this.generateMDX(outputDir, siteData, specs);
        break;
      case 'docusaurus':
        await this.generateDocusaurus(outputDir, siteData, specs);
        break;
      case 'vuepress':
        await this.generateVuePress(outputDir, siteData, specs);
        break;
      case 'mkdocs':
        await this.generateMkDocs(outputDir, siteData, specs);
        break;
    }
    
    // Generate API reference if enabled
    if (this.config.docs?.generate_api_reference !== false) {
      await this.generateAPIReference(outputDir, specs);
    }
    
    // Copy assets
    this.copyAssets(outputDir, theme);
    
    // Generate search index
    this.generateSearchIndex(outputDir, specs);
    
    console.log(`Documentation generated in ${outputDir}`);
    
    // Serve if requested
    if (options.serve) {
      this.serve(outputDir, options.port || 3000);
    }
  }

  getFilteredSpecs(includeDrafts) {
    return Object.values(this.specIndex.specs).filter(spec => {
      if (!includeDrafts && spec.status === 'draft') return false;
      if (spec.status === 'deprecated' || spec.status === 'superseded') return false;
      return true;
    });
  }

  groupSpecs(specs) {
    const groups = {
      api: [],
      feature: [],
      architecture: [],
      process: [],
      data: [],
      security: []
    };
    
    specs.forEach(spec => {
      if (groups[spec.type]) {
        groups[spec.type].push(spec);
      }
    });
    
    // Sort each group
    Object.values(groups).forEach(group => {
      group.sort((a, b) => a.id.localeCompare(b.id));
    });
    
    return groups;
  }

  prepareSiteData(specs, grouped) {
    const stats = {
      total: specs.length,
      approved: specs.filter(s => s.status === 'approved').length,
      implemented: specs.filter(s => s.status === 'implemented').length,
      review: specs.filter(s => s.status === 'review').length,
      draft: specs.filter(s => s.status === 'draft').length
    };
    
    const recent = [...specs]
      .sort((a, b) => new Date(b.updated) - new Date(a.updated))
      .slice(0, 10);
    
    return {
      site: this.config.docs?.site || { title: 'Specifications', description: '' },
      grouped,
      stats,
      recentSpecs: recent,
      generatedAt: new Date().toISOString()
    };
  }

  async generateHTML(outputDir, theme, siteData, specs) {
    const template = this.loadTemplate(`themes/${theme}/layout.hbs`);
    const compiled = Handlebars.compile(template);
    
    // Home page
    const homeHtml = compiled({ 
      ...siteData, 
      page: { title: siteData.site.title, isHome: true },
      content: this.renderTemplate('pages/home.hbs', siteData)
    });
    fs.writeFileSync(path.join(outputDir, 'index.html'), homeHtml);
    
    // Spec pages
    const specTemplate = this.loadTemplate(`themes/${theme}/spec.hbs`);
    const specCompiled = Handlebars.compile(specTemplate);
    
    specs.forEach(spec => {
      const specHtml = specCompiled({
        ...siteData,
        spec,
        page: { title: `${spec.title} (${spec.id})`, isSpec: true },
        content: this.renderSpecContent(spec)
      });
      
      const typeDir = path.join(outputDir, 'specs', spec.type);
      fs.mkdirSync(typeDir, { recursive: true });
      fs.writeFileSync(path.join(typeDir, `${spec.id}.html`), specHtml);
    });
    
    // Type index pages
    Object.entries(grouped).forEach(([type, typeSpecs]) => {
      if (typeSpecs.length > 0) {
        const typeHtml = compiled({
          ...siteData,
          page: { title: `${type.charAt(0).toUpperCase() + type.slice(1)} Specifications`, isTypeIndex: true },
          type,
          specs: typeSpecs,
          content: this.renderTemplate('pages/type-index.hbs', { type, specs: typeSpecs })
        });
        
        const typeDir = path.join(outputDir, 'specs', type);
        fs.mkdirSync(typeDir, { recursive: true });
        fs.writeFileSync(path.join(typeDir, 'index.html'), typeHtml);
      }
    });
  }

  async generateAPIReference(outputDir, specs) {
    const apiSpecs = specs.filter(s => s.type === 'api');
    if (apiSpecs.length === 0) return;
    
    const apiDir = path.join(outputDir, 'api-reference');
    fs.mkdirSync(apiDir, { recursive: true });
    
    // Main API index
    const apiIndexHtml = this.renderTemplate('pages/api-index.hbs', { specs: apiSpecs });
    fs.writeFileSync(path.join(apiDir, 'index.html'), apiIndexHtml);
    
    // Per-spec API reference
    const endpointTemplate = this.loadTemplate('pages/api-endpoint.hbs');
    const schemaTemplate = this.loadTemplate('pages/api-schema.hbs');
    
    apiSpecs.forEach(spec => {
      const specApiDir = path.join(apiDir, spec.id.toLowerCase());
      fs.mkdirSync(specApiDir, { recursive: true });
      
      // Endpoint pages
      spec.endpoints.forEach(endpoint => {
        const endpointHtml = Handlebars.compile(endpointTemplate)({
          spec,
          endpoint,
          site: this.config.docs?.site
        });
        const fileName = `${endpoint.method.toLowerCase()}-${endpoint.path.replace(/[^a-z0-9]/gi, '-')}.html`;
        fs.writeFileSync(path.join(specApiDir, fileName), endpointHtml);
      });
      
      // Schema pages
      spec.dataModels.forEach(model => {
        const schemaHtml = Handlebars.compile(schemaTemplate)({
          spec,
          model,
          site: this.config.docs?.site
        });
        fs.writeFileSync(path.join(specApiDir, `${model.name.toLowerCase()}.html`), schemaHtml);
      });
    });
  }

  generateSearchIndex(outputDir, specs) {
    const index = specs.map(spec => ({
      id: spec.id,
      title: spec.title,
      type: spec.type,
      status: spec.status,
      tags: spec.tags,
      url: `specs/${spec.type}/${spec.id}.html`,
      content: this.extractSearchContent(spec)
    }));
    
    fs.writeFileSync(
      path.join(outputDir, 'search-index.json'),
      JSON.stringify(index)
    );
  }

  serve(dir, port) {
    const express = require('express');
    const app = express();
    app.use(express.static(dir));
    app.listen(port, () => {
      console.log(`Documentation server running at http://localhost:${port}`);
    });
  }
}
```

## Related Skills

- [[spec-generate]] - Generates individual spec HTML
- [[spec-index]] - Provides indexed spec data
- [[spec-validate]] - Validates specs before doc generation
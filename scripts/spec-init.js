#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const args = process.argv.slice(2);
const projectName = args[0] || path.basename(process.cwd());
const template = args.find(a => a.startsWith('--template='))?.split('=')[1] || 'basic';

const templates = {
  basic: ['feature', 'api'],
  advanced: ['feature', 'api', 'architecture', 'process', 'data', 'security'],
  api: ['api', 'data', 'security'],
  cli: ['feature', 'process', 'data']
};

const selectedTemplates = templates[template] || templates.basic;

console.log(`Initializing Spec Kit project: ${projectName}`);
console.log(`Template: ${template}`);

// Create directory structure
const dirs = [
  'specs',
  'templates',
  'templates/generation',
  'scripts',
  'checklists',
  '.claude/skills'
];

dirs.forEach(dir => {
  const fullPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`Created directory: ${dir}`);
  }
});

// Create spec-kit.config.yaml if not exists
const configPath = path.join(process.cwd(), 'spec-kit.config.yaml');
if (!fs.existsSync(configPath)) {
  // Copy from template or create minimal
  const config = `
project:
  name: "${projectName}"
  repository: ""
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
    feature: [overview, requirements, testing]
    api: [overview, endpoints, data-models, security]
  max_line_length: 120
  forbidden_patterns:
    - "TODO:"
    - "FIXME:"
    - "XXX:"

linking:
  auto_link: true
  validate_on_commit: true

generation:
  default_output: "markdown"

review:
  required_reviewers: 2
  checklists:
    - name: "default"
      file: "checklists/default.md"

sync:
  code_directories:
    - "src"
    - "tests"

docs:
  output_dir: "./docs"
  theme: "default"
`;
  fs.writeFileSync(configPath, config.trim());
  console.log('Created spec-kit.config.yaml');
}

// Create default templates
selectedTemplates.forEach(type => {
  const templatePath = path.join(process.cwd(), 'templates', `${type}.md`);
  if (!fs.existsSync(templatePath)) {
    // Create minimal template
    const content = `---
id: {{SPEC_ID}}
title: {{TITLE}}
type: ${type}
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
Brief description of the ${type} specification.

## Requirements
- Requirement 1
- Requirement 2

## Changelog
- 1.0.0 ({{DATE}}): Initial draft
`;
    fs.writeFileSync(templatePath, content);
    console.log(`Created template: templates/${type}.md`);
  }
});

// Create default checklists
const defaultChecklist = `# Specification Review Checklist

## Completeness
- [ ] All required frontmatter fields present
- [ ] All required sections present for spec type
- [ ] No placeholder text remaining

## Clarity
- [ ] Requirements are unambiguous and testable
- [ ] Technical terms are defined

## Consistency
- [ ] Terminology consistent with other specs
- [ ] Cross-references valid and current

## Feasibility
- [ ] Requirements are technically achievable
- [ ] Dependencies are identified
`;
fs.writeFileSync(path.join(process.cwd(), 'checklists', 'default.md'), defaultChecklist);
console.log('Created checklists/default.md');

// Create generation templates
const mdTemplate = `---
{{yaml frontmatter}}
---

# {{frontmatter.title}}

{{#if sections.overview}}
{{{sections.overview}}}
{{/if}}

{{#if sections.requirements}}
## Requirements
{{{sections.requirements}}}
{{/if}}

## Changelog
{{#if sections.changelog}}
{{{sections.changelog}}}
{{else}}
- {{frontmatter.version}} ({{frontmatter.updated}}): Current version
{{/if}}
`;
fs.writeFileSync(path.join(process.cwd(), 'templates', 'generation', 'markdown.hbs'), mdTemplate);
console.log('Created templates/generation/markdown.hbs');

// Initialize git if not already
if (!fs.existsSync(path.join(process.cwd(), '.git'))) {
  try {
    execSync('git init', { stdio: 'ignore' });
    console.log('Initialized git repository');
  } catch (e) {
    console.log('Git not available, skipping git init');
  }
}

// Create .gitignore
const gitignore = `
# Spec Kit
.spec-index.json
.spec-backups/
docs/
output/
node_modules/
*.log
`;
fs.writeFileSync(path.join(process.cwd(), '.gitignore'), gitignore.trim());
console.log('Created .gitignore');

console.log('\n✅ Spec Kit project initialized successfully!');
console.log('\nNext steps:');
console.log('  1. Review spec-kit.config.yaml');
console.log('  2. Create your first spec: node scripts/spec-create.js <name> --type=feature');
console.log('  3. Validate: node scripts/spec-validate.js --all');
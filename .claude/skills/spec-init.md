---
name: spec-init
description: Initialize a new Spec Kit project with proper structure and templates
---

# spec-init Skill

Initialize a new Spec Kit project with proper structure and templates.

## Usage

```
/spec-init [project-name] [--template=basic|advanced|api|cli]
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| project-name | string | No | current directory name | Name of the project |
| --template | string | No | basic | Template variant: basic, advanced, api, cli |

## What It Does

1. Creates spec directory structure:
   - `specs/` - Specification files
   - `templates/` - Template files for different spec types
   - `scripts/` - Utility scripts
   - `checklists/` - Review checklists
   - `.claude/skills/` - Skill definitions

2. Generates base configuration files:
   - `spec-kit.config.yaml` - Main configuration
   - `.gitignore` - Git ignore rules
   - `package.json` - npm scripts for validation/generation

3. Sets up validation rules from templates

4. Creates example specifications for reference

## Template Variants

### basic
Minimal setup for small projects:
- Basic directory structure
- Feature and API templates
- Simple validation config

### advanced
Full-featured setup:
- All specification types
- Custom generation templates
- Advanced validation rules
- Documentation generation
- Sync configuration

### api
API-focused setup:
- OpenAPI/AsyncAPI templates
- API-specific validation
- Contract generation scripts

### cli
CLI tool setup:
- Command specification templates
- CLI-specific validation
- Help generation scripts

## Implementation

```bash
#!/bin/bash
# spec-init.sh

set -e

PROJECT_NAME=${1:-$(basename "$(pwd)")}
TEMPLATE=${2:-basic}

echo "Initializing Spec Kit project: $PROJECT_NAME"
echo "Template: $TEMPLATE"

# Create directory structure
mkdir -p specs templates/scripts checklists .claude/skills

# Create base files based on template
case $TEMPLATE in
  basic)
    create_basic_structure
    ;;
  advanced)
    create_advanced_structure
    ;;
  api)
    create_api_structure
    ;;
  cli)
    create_cli_structure
    ;;
  *)
    echo "Unknown template: $TEMPLATE"
    exit 1
    ;;
esac

echo "Spec Kit project initialized successfully!"
echo "Next steps:"
echo "  1. Review spec-kit.config.yaml"
echo "  2. Create your first spec: /spec-create <name> --type=feature"
echo "  3. Validate: /spec-validate --all"
```

## Related Skills

- [[spec-create]] - Create new specifications
- [[spec-validate]] - Validate specifications
- [[spec-generate]] - Generate artifacts from specs
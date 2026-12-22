---
name: spec-review
description: Review specifications for quality and completeness
---

# spec-review Skill

Review specifications for quality and completeness.

## Usage

```
/spec-review [--spec=<spec-path>] [--reviewer=<github-user>] [--checklist=<checklist-name>] [--assign] [--status=draft|review|approved] [--comment=<comment>] [--list]
```

## Parameters

| Parameter | Type | Required | Default | Description |
|-----------|------|----------|---------|-------------|
| --spec | string | No | - | Specific specification to review |
| --reviewer | string | No | - | GitHub username of reviewer |
| --checklist | string | No | default | Review checklist to use |
| --assign | boolean | No | false | Assign reviewer to spec |
| --status | string | No | - | Update spec status |
| --comment | string | No | - | Add review comment |
| --list | boolean | No | false | List pending reviews |

## Review Process

### 1. Assignment
```bash
/spec-review --spec=specs/001-user-auth-api.md --reviewer=@VictorHumberto01 --assign
```

### 2. Review with Checklist
```bash
/spec-review --spec=specs/001-user-auth-api.md --checklist=api-design
```

### 3. Update Status
```bash
/spec-review --spec=specs/001-user-auth-api.md --status=approved --comment="LGTM, ready for implementation"
```

## Review Checklists

### Default Checklist (checklists/default.md)
```markdown
# Specification Review Checklist

## Completeness
- [ ] All required frontmatter fields present
- [ ] All required sections present for spec type
- [ ] No placeholder text remaining (TBD, TODO, FIXME)

## Clarity
- [ ] Requirements are unambiguous and testable
- [ ] Technical terms are defined
- [ ] Diagrams/examples included where helpful

## Consistency
- [ ] Terminology consistent with other specs
- [ ] Cross-references valid and current
- [ ] Version numbers follow semantic versioning

## Feasibility
- [ ] Requirements are technically achievable
- [ ] Dependencies are identified and available
- [ ] Timeline estimates are reasonable

## Security (for api/data/security specs)
- [ ] Threat model referenced
- [ ] Authentication/authorization specified
- [ ] Data protection requirements clear
- [ ] Compliance requirements noted

## Testing
- [ ] Acceptance criteria defined
- [ ] Test scenarios identified
- [ ] Edge cases considered
```

### API Design Checklist (checklists/api-design.md)
```markdown
# API Design Review Checklist

## REST Principles
- [ ] Proper HTTP methods used
- [ ] Resource-oriented URLs
- [ ] Proper status codes
- [ ] Consistent naming (kebab-case for paths, camelCase for fields)

## Versioning
- [ ] Version in URL or header
- [ ] Breaking changes documented
- [ ] Deprecation policy defined

## Documentation
- [ ] All endpoints documented
- [ ] Request/response examples provided
- [ ] Error responses documented
- [ ] Authentication requirements clear

## Performance
- [ ] Pagination for list endpoints
- [ ] Field selection (sparse fieldsets)
- [ ] Caching headers specified
- [ ] Rate limits documented

## Security
- [ ] Auth required on all endpoints
- [ ] Input validation specified
- [ ] Output encoding requirements
- [ ] PII handling documented
```

## Review Statuses

| Status | Meaning | Next Actions |
|--------|---------|--------------|
| draft | Work in progress | Author edits, self-review |
| review | Under active review | Reviewers provide feedback |
| approved | Approved for implementation | Implementation can begin |
| implemented | Code matches spec | Sync verification needed |
| deprecated | No longer valid | Archive or supersede |
| superseded | Replaced by newer spec | Link to replacement |

## Implementation

```javascript
// spec-review.js
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const { Octokit } = require('@octokit/rest');

class SpecReviewer {
  constructor(specDir = 'specs', config = {}) {
    this.specDir = specDir;
    this.config = config;
    this.octokit = config.githubToken ? new Octokit({ auth: config.githubToken }) : null;
  }

  async assignReviewer(specId, reviewer) {
    const spec = this.loadSpec(specId);
    if (!spec) throw new Error(`Spec not found: ${specId}`);

    if (!spec.frontmatter.reviewers) spec.frontmatter.reviewers = [];
    if (!spec.frontmatter.reviewers.includes(reviewer)) {
      spec.frontmatter.reviewers.push(reviewer);
      spec.frontmatter.status = 'review';
      spec.frontmatter.updated = new Date().toISOString().split('T')[0];
      this.writeSpec(spec);
    }

    // Create GitHub issue for review if configured
    if (this.octokit && this.config.repo) {
      await this.createReviewIssue(spec, reviewer);
    }

    console.log(`Assigned ${reviewer} to review ${specId}`);
  }

  async createReviewIssue(spec, reviewer) {
    const { owner, repo } = this.parseRepo(this.config.repo);
    const issue = await this.octokit.issues.create({
      owner,
      repo,
      title: `Review: ${spec.frontmatter.title} (${spec.frontmatter.id})`,
      body: `Please review specification **${spec.frontmatter.title}**.\n\n` +
            `**Spec ID:** ${spec.frontmatter.id}\n` +
            `**Type:** ${spec.frontmatter.type}\n` +
            `**File:** ${spec.file}\n\n` +
            `**Checklist:** ${this.config.defaultChecklist || 'default'}\n\n` +
            `@${reviewer.replace('@', '')} assigned as reviewer.`,
      labels: ['spec:review', `spec:${spec.frontmatter.type}`],
      assignees: [reviewer.replace('@', '')]
    });
    return issue.data.number;
  }

  async runChecklist(specId, checklistName = 'default') {
    const spec = this.loadSpec(specId);
    if (!spec) throw new Error(`Spec not found: ${specId}`);

    const checklist = this.loadChecklist(checklistName);
    const results = [];

    for (const item of checklist.items) {
      const result = this.checkItem(spec, item);
      results.push({ item: item.text, passed: result.passed, details: result.details });
    }

    const passed = results.filter(r => r.passed).length;
    const total = results.length;

    console.log(`\nChecklist: ${checklistName} (${passed}/${total} passed)`);
    results.forEach(r => {
      console.log(`  ${r.passed ? '✓' : '✗'} ${r.item}`);
      if (r.details) console.log(`    ${r.details}`);
    });

    return { passed: passed === total, results };
  }

  checkItem(spec, item) {
    // Simplified check logic - in practice would be more sophisticated
    const checks = {
      'required frontmatter fields': () => this.config.requiredFrontmatter.every(f => spec.frontmatter[f]),
      'required sections present': () => this.config.requiredSections[spec.frontmatter.type]?.every(s => spec.sections[s]),
      'no placeholder text': () => !/(TODO|FIXME|TBD|XXX):/i.test(spec.body),
      'cross-references valid': () => this.validateReferences(spec),
      'consistent terminology': () => true, // Would need terminology database
    };

    const checkFn = checks[item.text.toLowerCase()];
    if (checkFn) {
      return { passed: checkFn(), details: checkFn() ? '' : 'Check failed' };
    }
    return { passed: null, details: 'Manual check required' };
  }

  async updateStatus(specId, status, comment) {
    const validStatuses = ['draft', 'review', 'approved', 'implemented', 'deprecated', 'superseded'];
    if (!validStatuses.includes(status)) {
      throw new Error(`Invalid status: ${status}`);
    }

    const spec = this.loadSpec(specId);
    spec.frontmatter.status = status;
    spec.frontmatter.updated = new Date().toISOString().split('T')[0];

    if (comment) {
      if (!spec.frontmatter.review_comments) spec.frontmatter.review_comments = [];
      spec.frontmatter.review_comments.push({
        date: new Date().toISOString(),
        author: this.getCurrentUser(),
        status,
        comment
      });
    }

    this.writeSpec(spec);
    console.log(`Updated ${specId} status to ${status}`);
  }

  listPendingReviews(reviewer = null) {
    const files = glob.sync(`${this.specDir}/**/*.md`);
    const pending = [];

    files.forEach(file => {
      const { frontmatter } = this.parseSpec(file);
      if (frontmatter.status === 'review') {
        if (!reviewer || (frontmatter.reviewers || []).includes(reviewer)) {
          pending.push({
            id: frontmatter.id,
            title: frontmatter.title,
            file,
            reviewers: frontmatter.reviewers,
            updated: frontmatter.updated
          });
        }
      }
    });

    if (pending.length === 0) {
      console.log('No pending reviews');
    } else {
      console.log(`\nPending Reviews (${pending.length}):`);
      pending.forEach(p => {
        console.log(`  ${p.id}: ${p.title} [${p.reviewers.join(', ')}] - ${p.file}`);
      });
    }

    return pending;
  }

  parseRepo(repoUrl) {
    const match = repoUrl.match(/github\.com\/([^\/]+)\/([^\/]+)/);
    return { owner: match[1], repo: match[2].replace('.git', '') };
  }

  getCurrentUser() {
    // In practice, get from git config or GitHub API
    return '@' + (process.env.GITHUB_USER || 'unknown');
  }
}
```

## Related Skills

- [[spec-validate]] - Run validation before review
- [[spec-link]] - Verify cross-references during review
- [[spec-sync]] - Verify implementation matches approved spec
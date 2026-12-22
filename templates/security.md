---
id: {{SPEC_ID}}
title: {{TITLE}}
type: security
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
Description of the security requirements, threat model, or security architecture.

## Threat Model

### Assets
| Asset | Classification | Description |
|-------|----------------|-------------|
| User Data | Confidential | PII, credentials, preferences |
| API Keys | Secret | Service-to-service authentication |
| Audit Logs | Internal | Security event records |

### Threat Actors
| Actor | Motivation | Capability |
|-------|------------|------------|
| External Attacker | Data theft, disruption | Network access, automated tools |
| Malicious Insider | Data exfiltration | Legitimate access, elevated privileges |
| Accidental Insider | Human error | Legitimate access |

### Threats (STRIDE)

#### Spoofing
| ID | Threat | Target | Likelihood | Impact | Mitigation |
|----|--------|--------|------------|--------|------------|
| T-001 | Credential stuffing | Auth API | High | High | Rate limiting, MFA |
| T-002 | Session hijacking | User sessions | Medium | High | Secure cookies, short expiry |

#### Tampering
| ID | Threat | Target | Likelihood | Impact | Mitigation |
|----|--------|--------|------------|--------|------------|
| T-003 | Parameter manipulation | API endpoints | High | Medium | Input validation, schema enforcement |
| T-004 | Data injection | Database | Medium | High | Parameterized queries, ORM |

#### Repudiation
| ID | Threat | Target | Likelihood | Impact | Mitigation |
|----|--------|--------|------------|--------|------------|
| T-005 | Action denial | Audit trail | Low | Medium | Immutable logs, digital signatures |

#### Information Disclosure
| ID | Threat | Target | Likelihood | Impact | Mitigation |
|----|--------|--------|------------|--------|------------|
| T-006 | PII exposure | API responses | Medium | High | Field filtering, encryption |
| T-007 | Error leakage | Error messages | High | Low | Generic errors, logging separation |

#### Denial of Service
| ID | Threat | Target | Likelihood | Impact | Mitigation |
|----|--------|--------|------------|--------|------------|
| T-008 | Resource exhaustion | API/Database | Medium | High | Rate limiting, circuit breakers |

#### Elevation of Privilege
| ID | Threat | Target | Likelihood | Impact | Mitigation |
|----|--------|--------|------------|--------|------------|
| T-009 | Role bypass | Authorization | Low | Critical | RBAC, attribute-based access |

## Security Requirements

### Authentication
- REQ-AUTH-001: Multi-factor authentication for admin accounts
- REQ-AUTH-002: JWT with RS256, 24h expiry
- REQ-AUTH-003: Refresh token rotation

### Authorization
- REQ-AUTHZ-001: Role-based access control (RBAC)
- REQ-AUTHZ-002: Resource-level permissions
- REQ-AUTHZ-003: Default deny policy

### Data Protection
- REQ-DATA-001: Encryption at rest (AES-256)
- REQ-DATA-002: Encryption in transit (TLS 1.3)
- REQ-DATA-003: PII pseudonymization in non-prod
- REQ-DATA-004: Key rotation every 90 days

### Network Security
- REQ-NET-001: WAF for public endpoints
- REQ-NET-002: Private subnets for databases
- REQ-NET-003: VPC flow logs enabled

### Application Security
- REQ-APP-001: Content Security Policy
- REQ-APP-002: Security headers (Helmet.js)
- REQ-APP-003: Dependency scanning (SAST/DAST)
- REQ-APP-004: Secure coding training

### Logging & Monitoring
- REQ-LOG-001: Structured audit logging
- REQ-LOG-002: Real-time alerting on anomalies
- REQ-LOG-003: Log retention 1 year minimum

## Compliance
| Standard | Requirement | Status |
|----------|-------------|--------|
| GDPR | Data subject rights | In Progress |
| SOC 2 | Access controls | Compliant |
| PCI DSS | Cardholder data | N/A |

## Incident Response
1. Detection: Automated alerts
2. Analysis: Security team triage
3. Containment: Isolate affected systems
4. Eradication: Remove threat
5. Recovery: Restore services
6. Lessons Learned: Post-incident review

## Security Testing
- SAST: Every PR
- DAST: Weekly
- Penetration Test: Quarterly
- Dependency Scan: Daily

## Changelog
- 1.0.0 ({{DATE}}): Initial draft
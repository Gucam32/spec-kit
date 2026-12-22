# Security Review Checklist

## Threat Modeling
- [ ] Threat model documented (STRIDE, PASTA, or similar)
- [ ] Assets identified and classified
- [ ] Threat actors identified
- [ ] Threats enumerated with likelihood/impact
- [ ] Mitigations mapped to threats

## Authentication
- [ ] Strong password policy enforced
- [ ] Multi-factor authentication for sensitive operations
- [ ] Session management secure (HttpOnly, Secure, SameSite)
- [ ] Token expiration appropriate (access: 15-60min, refresh: days)
- [ ] Token revocation on logout/password change
- [ ] Brute force protection (rate limiting, lockout)

## Authorization
- [ ] Principle of least privilege
- [ ] Role-based access control (RBAC) implemented
- [ ] Resource-level permissions where needed
- [ ] Default deny policy
- [ ] Authorization checks on every request
- [ ] No authorization bypasses (IDOR prevention)

## Data Protection
- [ ] Encryption at rest (AES-256 or equivalent)
- [ ] Encryption in transit (TLS 1.2+)
- [ ] Key management (rotation, storage, access)
- [ ] PII identified and protected
- [ ] Data minimization practiced
- [ ] Secure deletion procedures

## Input Validation
- [ ] Schema validation on all inputs
- [ ] Allowlist validation preferred over denylist
- [ ] File upload validation (type, size, content)
- [ ] SQL injection prevention (parameterized queries)
- [ ] XSS prevention (output encoding, CSP)
- [ ] XXE prevention (disable external entities)

## API Security
- [ ] Rate limiting implemented
- [ ] CORS policy restrictive
- [ ] Security headers (CSP, HSTS, X-Frame-Options, etc.)
- [ ] API versioning with deprecation policy
- [ ] Sensitive data not in URLs/logs
- [ ] Request/response size limits

## Infrastructure
- [ ] Network segmentation (public/private subnets)
- [ ] WAF for public endpoints
- [ ] DDoS protection
- [ ] Secrets management (no hardcoded secrets)
- [ ] Container/base image scanning
- [ ] Infrastructure as Code security

## Logging & Monitoring
- [ ] Structured logging (JSON)
- [ ] Security events logged (auth failures, access denied, etc.)
- [ ] No sensitive data in logs
- [ ] Log integrity protection
- [ ] Real-time alerting on anomalies
- [ ] Audit trail for compliance

## Compliance
- [ ] Applicable regulations identified (GDPR, HIPAA, PCI, etc.)
- [ ] Data subject rights supported
- [ ] Data processing agreements in place
- [ ] Retention/disposal policies
- [ ] Regular compliance assessments

## Incident Response
- [ ] Incident response plan documented
- [ ] Roles and responsibilities defined
- [ ] Communication plan
- [ ] Forensic readiness
- [ ] Regular tabletop exercises
- [ ] Post-incident review process

## Secure Development
- [ ] SAST integrated in CI/CD
- [ ] DAST for running applications
- [ ] Dependency scanning (SCA)
- [ ] Container scanning
- [ ] Security training for developers
- [ ] Threat modeling for new features
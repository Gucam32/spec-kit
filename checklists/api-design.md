# API Design Review Checklist

## REST Principles
- [ ] Proper HTTP methods used (GET, POST, PUT, PATCH, DELETE)
- [ ] Resource-oriented URLs (nouns, not verbs)
- [ ] Proper HTTP status codes (2xx, 4xx, 5xx)
- [ ] Consistent naming: kebab-case for paths, camelCase for fields
- [ ] Plural resource names (/users not /user)

## Versioning
- [ ] Version in URL (/v1/) or header (Accept-Version)
- [ ] Breaking changes documented
- [ ] Deprecation policy defined (6 months minimum)
- [ ] Sunset headers on deprecated endpoints

## Documentation
- [ ] All endpoints documented
- [ ] Request/response examples provided
- [ ] Error responses documented with codes
- [ ] Authentication requirements clear
- [ ] Rate limits documented
- [ ] Pagination documented for list endpoints

## Request Design
- [ ] Query parameters for filtering, sorting, pagination
- [ ] Sparse fieldsets (?fields=id,name) supported
- [ ] Request body schemas defined
- [ ] Required vs optional fields clear
- [ ] Input validation rules specified

## Response Design
- [ ] Consistent response envelope
- [ ] Proper Content-Type headers
- [ ] ETags for caching
- [ ] Link headers for pagination
- [ ] Error format consistent

## Performance
- [ ] Pagination for list endpoints (cursor or offset)
- [ ] Field selection (sparse fieldsets)
- [ ] Caching headers specified (Cache-Control, ETag)
- [ ] Rate limits documented with headers
- [ ] Compression supported (gzip, brotli)

## Security
- [ ] Auth required on all non-public endpoints
- [ ] Input validation specified (schema validation)
- [ ] Output encoding requirements
- [ ] PII handling documented
- [ ] CORS policy defined
- [ ] Security headers (CSP, HSTS, etc.)

## Reliability
- [ ] Idempotency keys for mutating operations
- [ ] Retry-after headers for rate limiting
- [ ] Circuit breaker considerations
- [ ] Health check endpoint
- [ ] Graceful degradation documented

## Evolution
- [ ] Backward compatibility maintained
- [ ] New fields optional with defaults
- [ ] Deprecation process documented
- [ ] Migration guide for breaking changes
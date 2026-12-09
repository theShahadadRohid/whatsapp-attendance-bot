# API Standards

**Status:** Draft

## 1. Purpose

This document defines the common standards and rules for designing, implementing, documenting, and maintaining APIs in the Lead Bangladesh Workforce SaaS.

All backend modules must follow these standards to ensure:

- Consistent API behavior.
- Secure authentication and authorization.
- Reliable organization data isolation.
- Predictable request and response formats.
- Consistent validation and error handling.
- Maintainable API documentation.
- Easier frontend and backend integration.

These standards apply to Platform, Organization, Employee, and Shared Application Services APIs.

---

## 2. API Architecture Principles

All APIs must follow these principles:

1. The backend is the authoritative source for authentication, authorization, tenant isolation, and business rules.
2. Every protected endpoint must authenticate the request.
3. Every endpoint must verify the actor's permission before performing protected operations.
4. Organization-owned data must always be accessed within the authenticated organization's context.
5. Client-supplied organization IDs must never be trusted as proof of organization access.
6. Request data must be validated before business operations are performed.
7. API responses and errors must follow consistent formats.
8. Sensitive operations must be protected against accidental duplicate execution.
9. Important operations must generate appropriate audit and application logs.
10. API documentation must remain synchronized with the implementation.

---

## 3. API Versioning and Route Naming

### 3.1 Versioning

Use URL-based API versioning.

Recommended structure:

`/api/v1/...`

Example:

```text
/api/v1/platform/auth/login
/api/v1/organization/auth/login
/api/v1/organization/employees
/api/v1/employee/attendance
```

Breaking API changes should introduce a new version rather than silently changing an existing contract.

Non-breaking additions may be introduced within the existing version when they preserve compatibility.

### 3.2 Route naming

Use:

- Lowercase route names.
- Plural nouns for resource collections.
- Consistent resource nesting.
- HTTP methods that represent the operation.

Examples:

| Method | Route | Purpose |
|---|---|---|
| GET | `/employees` | List employees |
| GET | `/employees/:employeeId` | Get one employee |
| POST | `/employees` | Create an employee |
| PATCH | `/employees/:employeeId` | Update an employee |
| DELETE | `/employees/:employeeId` | Delete or deactivate an employee, according to the documented contract |

Use action routes only when an operation represents a specific business action that cannot be clearly represented through ordinary resource updates.

Example:

`POST /leave-requests/:leaveRequestId/approve`

### 3.3 API context separation

Platform and organization APIs must have clearly separated authentication and authorization contexts.

Recommended route namespaces:

| Context | Route prefix |
|---|---|
| Platform | `/api/v1/platform` |
| Organization administration | `/api/v1/organization` |
| Employee self-service | `/api/v1/employee` |

Employee self-service is not a separate authentication system. It operates using an authenticated organization account associated with an employee profile.

Route separation alone does not provide security. Backend authorization must still verify the request context and permissions.

---

## 4. Authentication Requirements

Every endpoint must declare whether authentication is required.

Possible requirements:

| Authentication type | Description |
|---|---|
| Public | No authenticated account required |
| Platform | Requires a valid platform account |
| Organization | Requires a valid organization account |
| Employee self-service | Requires an organization account associated with an employee profile |

### 4.1 Platform authentication

Platform endpoints must use platform authentication.

A platform account must not automatically receive access to organization endpoints.

### 4.2 Organization authentication

Organization endpoints must use organization authentication.

Every organization account belongs to exactly one organization.

The backend must establish the organization context from the authenticated account.

### 4.3 Employee self-service

Employee self-service endpoints must verify:

- The authenticated account belongs to an organization.
- The account is associated with an employee profile.
- The employee profile belongs to the same organization.
- The requested operation is permitted for that employee.

An employee must not access another employee's private information unless an additional permission explicitly allows it.

### 4.4 Token and session validation

Protected endpoints must verify:

- Token validity.
- Token expiration.
- Account status.
- Session validity where applicable.
- Authentication context.
- Relevant organization account status.

Suspended or disabled accounts must not be allowed to perform ordinary authenticated operations.

Authentication implementation details must remain consistent with `02-identity-and-access/authentication.md`.

---

## 5. Organization Context Resolution

Organization context is mandatory for organization-owned operations.

### 5.1 Source of organization context

The backend must derive organization context from the authenticated organization account.

For example:

1. A user authenticates with an organization account.
2. The authentication layer identifies the account.
3. The backend resolves its organization.
4. The organization context is made available to authorized application services.
5. Database operations are restricted to that organization.

### 5.2 Untrusted organization identifiers

The following client-supplied values must not independently establish organization access:

- `organizationId` in request body.
- `organizationId` in query parameters.
- `organizationId` in URL parameters.
- Organization selection in frontend state.
- Organization identifiers stored in local storage.

An organization identifier may be accepted for a documented purpose, but it must be validated against the authenticated context.

### 5.3 Tenant-scoped database operations

All organization-owned reads and writes must apply organization scope.

Example:

```text
Find employee where:
- employeeId = requested employee ID
- organizationId = authenticated organization ID
```

The same rule applies to:

- Lists.
- Searches.
- Filters.
- Pagination.
- Reports.
- Exports.
- Updates.
- Deletes.
- Background jobs.

See `03-multi-tenancy/tenant-isolation.md` for the full tenant isolation requirements.

---

## 6. Authorization and Resource Ownership

Authentication confirms who is making a request.

Authorization determines what that account is allowed to do.

Every protected endpoint must perform authorization checks on the backend.

### 6.1 Permission checks

Every endpoint specification must identify:

- Required permission.
- Applicable authentication context.
- Allowed actor or role conditions.
- Resource ownership requirements.
- Additional business restrictions.

Example permission identifiers:

```text
employee.read
employee.create
employee.update
employee.deactivate
attendance.read
attendance.adjust
leave.request.read
leave.request.approve
payroll.read
payroll.manage
```

These are naming examples, not an approved final permission catalogue.

### 6.2 Resource ownership

The backend must verify that the requested resource belongs to the expected organization or is otherwise accessible within the actor's authorized scope.

For employee self-service:

- Employees may access their own permitted records.
- Access to another employee's records requires additional authorization.
- Changing an employee ID in a request must not provide access to another employee's data.

### 6.3 Authorization enforcement

Authorization must be enforced in backend application logic.

Frontend route guards, hidden buttons, and disabled controls are not security boundaries.

---

## 7. Request Validation and Sanitization

Every endpoint must validate incoming data before processing it.

### 7.1 Validation requirements

Validation must cover:

- Required fields.
- Data types.
- String length.
- Numeric ranges.
- Valid identifiers.
- Date and time formats.
- Enum and status values.
- Nested object structures.
- Array sizes.
- File types and file sizes.
- Business-specific restrictions.

### 7.2 Validation layers

Use the appropriate validation layer for each responsibility:

| Layer | Responsibility |
|---|---|
| Request validation | Verify incoming request structure and values |
| Business validation | Verify domain rules and allowed operations |
| Authorization validation | Verify actor permissions and resource ownership |
| Database validation | Protect data integrity and structural constraints |

Passing request validation does not mean a business operation is permitted.

### 7.3 Sanitization

Untrusted input must be handled safely.

Requirements include:

- Preventing injection vulnerabilities.
- Rejecting unexpected fields where appropriate.
- Safely handling user-generated text.
- Validating file uploads.
- Preventing unsafe query construction.
- Avoiding direct execution of client-supplied database operators.

Do not rely on sanitization alone instead of proper validation and safe database queries.

### 7.4 Mass assignment protection

Only explicitly permitted fields may be updated through an API.

Never allow a client to modify protected fields such as:

- `organizationId`
- Account roles or permissions.
- Account security status.
- Employee ownership references.
- Audit fields.
- System-managed timestamps.

Fields may be updated only through their authorized business workflows.

---

## 8. Response Envelope

All APIs should use a consistent response structure.

### 8.1 Successful response

Recommended structure:

```json
{
  "success": true,
  "message": "Employee retrieved successfully",
  "data": {
    "id": "example-id",
    "name": "Example Employee"
  }
}
```

### 8.2 List response

Recommended structure:

```json
{
  "success": true,
  "message": "Employees retrieved successfully",
  "data": [],
  "pagination": {
    "page": 1,
    "limit": 20,
    "totalItems": 100,
    "totalPages": 5
  }
}
```

### 8.3 Response rules

- Use consistent field names.
- Do not expose internal database details unnecessarily.
- Do not return password hashes, tokens, or sensitive security information.
- Do not expose another organization's data.
- Return only fields permitted for the authenticated actor.
- Keep error and success structures consistent.

The exact response envelope must be standardized before frontend API integration begins.

---

## 9. Pagination

List endpoints returning potentially large datasets must support pagination.

Recommended query parameters:

```text
?page=1&limit=20
```

Rules:

- Page numbering starts at 1.
- The default page size should be documented.
- A maximum page size must be enforced.
- Invalid page values must be rejected or handled consistently.
- Total counts must respect authorization and organization scope.
- Pagination must not expose records outside the permitted scope.

Offset pagination may be used initially. Cursor pagination can be introduced when large datasets or performance requirements justify it.

---

## 10. Filtering, Sorting, and Search

List endpoints may support documented filters, sorting, and search.

### 10.1 Filtering

Example:

```text
GET /api/v1/organization/employees?status=active
```

Only explicitly supported filters should be accepted.

### 10.2 Sorting

Example:

```text
GET /api/v1/organization/employees?sortBy=createdAt&sortOrder=desc
```

Rules:

- Only approved sortable fields may be used.
- Sorting direction must be validated.
- Sensitive or internal fields must not be exposed through arbitrary sorting.

### 10.3 Search

Example:

```text
GET /api/v1/organization/employees?search=rahim
```

Search must:

- Operate only on approved searchable fields.
- Respect authorization and tenant scope.
- Validate search length and format.
- Avoid unsafe dynamic database queries.

Filtering, sorting, and searching must never bypass organization isolation.

---

## 11. HTTP Status Codes and Error Handling

Use appropriate HTTP status codes consistently.

| Status | Meaning | Example |
|---|---|---|
| 200 | OK | Successful read or update |
| 201 | Created | Resource created |
| 204 | No Content | Successful operation without response body |
| 400 | Bad Request | Invalid request structure |
| 401 | Unauthorized | Missing or invalid authentication |
| 403 | Forbidden | Authenticated actor lacks permission |
| 404 | Not Found | Resource does not exist or is not accessible |
| 409 | Conflict | Duplicate or conflicting operation |
| 422 | Unprocessable Entity | Valid structure but failed business validation |
| 429 | Too Many Requests | Rate limit exceeded |
| 500 | Internal Server Error | Unexpected server error |

The exact use of 400 and 422 must be standardized across the application.

### 11.1 Error response structure

Recommended structure:

```json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": [
      {
        "field": "email",
        "message": "A valid email address is required"
      }
    ]
  },
  "requestId": "request-id"
}
```

### 11.2 Error code standards

Error codes must be stable, descriptive, and independent of the human-readable message.

Examples:

```text
AUTHENTICATION_REQUIRED
INVALID_CREDENTIALS
ACCOUNT_SUSPENDED
PERMISSION_DENIED
RESOURCE_NOT_FOUND
TENANT_ACCESS_DENIED
VALIDATION_ERROR
DUPLICATE_RESOURCE
BUSINESS_RULE_VIOLATION
RATE_LIMIT_EXCEEDED
INTERNAL_SERVER_ERROR
```

### 11.3 Security considerations

Error responses must not expose:

- Password hashes.
- Access or refresh tokens.
- Database credentials.
- Internal stack traces.
- Sensitive infrastructure details.
- Information that unnecessarily reveals another organization's records.

Where appropriate, inaccessible resources should return the same response as nonexistent resources to prevent information disclosure.

---

## 12. Idempotency

Sensitive operations and operations that may be retried must be evaluated for idempotency protection.

Idempotency means that repeating the same authorized request does not accidentally perform the same business operation multiple times.

Potential use cases:

- Payroll processing.
- Payment processing.
- Employee account invitations.
- Leave approval actions.
- Attendance adjustments.
- Bulk imports.
- Other operations with financial or significant business consequences.

### 12.1 Idempotency key

For applicable endpoints, the client may send:

```text
Idempotency-Key: unique-request-key
```

The backend must define:

- Which endpoints require an idempotency key.
- How keys are scoped to an account or organization.
- How request payloads are compared.
- How long keys are retained.
- What happens when the same key is used with a different payload.
- How concurrent duplicate requests are handled.

Idempotency requirements must be documented per endpoint.

---

## 13. Rate Limiting

Rate limits must protect the API against abuse, brute-force attempts, accidental excessive requests, and resource exhaustion.

Rate limits should be considered for:

- Authentication endpoints.
- Password reset endpoints.
- Invitation endpoints.
- Search endpoints.
- File uploads.
- Export operations.
- Public endpoints.
- Expensive reporting operations.

Rate limits may be applied using account, IP address, organization, or endpoint-specific rules.

The implementation must document:

- Rate limit scope.
- Request limit.
- Time window.
- Enforcement behavior.
- Response status and error format.
- Whether limits differ by subscription plan.

Exact rate limits remain an implementation decision.

---

## 14. OpenAPI Documentation

All public and protected API endpoints must be documented using OpenAPI.

Documentation should describe:

- Route and HTTP method.
- Purpose.
- Authentication requirements.
- Required permissions.
- Request parameters.
- Request body schema.
- Response schemas.
- Pagination and filter parameters.
- Possible HTTP status codes.
- Error codes.
- Idempotency requirements.
- Important business rules.

The OpenAPI documentation must remain synchronized with the actual API implementation.

Changes to endpoint behavior must include corresponding documentation updates.

---

## 15. Logging and Request IDs

Every API request should have a unique request or correlation ID.

The request ID should help trace a request across:

- Middleware.
- Controllers.
- Application services.
- Database operations.
- Background jobs, where applicable.
- Error logs.

### 15.1 Logging requirements

Log appropriate information such as:

- Request ID.
- HTTP method.
- Route.
- Response status.
- Processing duration.
- Relevant actor and organization context.
- Error code.
- Important operation outcome.

### 15.2 Sensitive information

Never log:

- Passwords.
- Access tokens.
- Refresh tokens.
- Invitation secrets.
- Password reset tokens.
- Full payment credentials.
- Other sensitive personal or authentication data.

Application logs and audit logs serve different purposes and must not be treated as interchangeable.

Audit logging requirements should be defined separately in the security and operations documentation.

---

## 16. API Endpoint Specification Template

Every endpoint must have a documented specification before implementation.

### Endpoint: [Endpoint Name]

**Module:** Platform / Organization / Employee / Shared Services

**Method:** GET / POST / PATCH / PUT / DELETE

**Route:** `/api/v1/...`

**Purpose:** TBD

**Actor:** TBD

**Authentication requirement:** Public / Platform / Organization / Employee self-service

**Required permission:** TBD

**Tenant scope:** Platform / Organization / Own employee / Shared

**Resource ownership checks:**
- TBD

**Request parameters:**
- TBD

**Request body:**
- TBD

**Validation rules:**
- TBD

**Business rules:**
- TBD

**Response format:**
- TBD

**Pagination/filtering/sorting:** Applicable / Not applicable

**Side effects:**
- Database changes.
- Notifications.
- Audit events.
- Background jobs.
- Other external operations.

**Idempotency requirement:** Required / Not required / TBD

**Rate limit:** TBD

**Possible errors:**
- TBD

**OpenAPI documentation:** Required

**Implementation status:** Proposed / In Progress / Implemented / Reviewed

---

## 17. API Security Checklist

Before an endpoint is considered complete, verify:

- [ ] Authentication requirements are enforced.
- [ ] Correct authentication context is used.
- [ ] Required permissions are checked.
- [ ] Organization context is resolved by the backend.
- [ ] Tenant isolation is enforced.
- [ ] Resource ownership is validated.
- [ ] Request input is validated.
- [ ] Unauthorized fields cannot be modified.
- [ ] Responses do not expose sensitive information.
- [ ] Error responses follow the standard format.
- [ ] Idempotency is implemented where required.
- [ ] Rate limiting is considered.
- [ ] Important operations are logged.
- [ ] OpenAPI documentation is updated.

---

## 18. Open Architecture Decisions

The following decisions remain open:

- Final API versioning and deprecation policy.
- Exact route naming and namespace conventions.
- Final success response envelope.
- Standard use of HTTP 400 versus 422.
- Default and maximum pagination limits.
- Offset versus cursor pagination strategy.
- Standard filtering and sorting conventions.
- Final error code catalogue.
- Idempotency storage and retention strategy.
- Rate limit values and subscription-based limits.
- Request ID generation and propagation.
- OpenAPI generation and maintenance approach.
- API compatibility and backward-compatibility policy.

These decisions should be finalized before API implementation is standardized across modules.

---

## 19. Approval Criteria

This document can be considered ready for approval when:

- API context boundaries are clearly defined.
- Authentication and authorization requirements are documented.
- Organization context resolution is defined.
- Tenant isolation requirements are consistent with the multi-tenancy architecture.
- Request and response formats are standardized.
- Validation and error handling rules are established.
- Pagination, filtering, and sorting standards are defined.
- Idempotency and rate-limiting requirements are reviewed.
- OpenAPI documentation requirements are established.
- Logging and request tracing requirements are documented.
- No unresolved critical API security decisions remain.

**Final Status:** Draft — API standards require review and approval before implementation.
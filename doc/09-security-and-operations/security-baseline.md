# Security Baseline

**Status:** Draft

## 1. Purpose

This document defines the minimum security requirements for the Lead Bangladesh Workforce SaaS.

It establishes security principles and controls that must be followed across the Platform, Organization, Employee, Shared Services, APIs, database, and deployment infrastructure.

The purpose is to protect:

- User accounts and authentication credentials.
- Organization and employee information.
- Attendance and leave records.
- Payroll and financial information.
- Uploaded files and documents.
- Platform configuration and administrative operations.
- Application infrastructure and system availability.

This document defines architectural security requirements. Detailed threat modeling, implementation-specific security configurations, and security acceptance criteria will be documented separately.

## 2. Security Principles

The entire system must follow these principles:

1. **Security by design:** Security must be considered during architecture and development, not added only after implementation.
2. **Backend authority:** The backend is responsible for enforcing authentication, authorization, tenant isolation, and business rules.
3. **Least privilege:** Every account and service should receive only the access necessary for its responsibilities.
4. **Deny by default:** Access must be denied when authorization cannot be established.
5. **Tenant isolation:** Organization data must remain separated.
6. **Defense in depth:** Important security controls should not depend on a single protection mechanism.
7. **Secure defaults:** Configuration should favor secure behavior.
8. **Data minimization:** Collect, expose, and retain only the information necessary for legitimate purposes.
9. **Auditability:** Sensitive and administrative operations must be traceable.
10. **Fail safely:** Security failures must not result in unrestricted access.
11. **Separation of responsibilities:** Platform, Organization, Employee, and infrastructure responsibilities must remain clearly separated.
12. **Continuous improvement:** Security controls must be reviewed and updated as the system evolves.

## 3. Authentication and Session Security

Authentication must follow the approved Identity Model and Authentication document.

### 3.1 Separate Authentication Contexts

The system has two authentication contexts:

- Platform Authentication.
- Organization Authentication.

Employee self-service uses Organization Authentication through the Organization account associated with the Employee Profile.

Security requirements:

- Platform accounts must authenticate through Platform Authentication.
- Organization accounts must authenticate through Organization Authentication.
- Platform and Organization authentication identities must remain separate.
- A Platform account must not automatically receive Organization access.
- An Organization account must belong to exactly one organization.
- An Organization account must not switch its tenant context to another organization.
- A person working for multiple organizations must use separate Organization accounts.
- A person who is both a Platform administrator and an employee must use separate Platform and Organization accounts.

### 3.2 Session Security

The system must:

- Use secure HTTPS communication.
- Protect refresh credentials using appropriately configured Secure, HttpOnly cookies.
- Avoid storing authentication tokens in localStorage or sessionStorage.
- Use short-lived access credentials where applicable.
- Rotate refresh credentials according to the approved authentication design.
- Support session revocation.
- Revoke sessions after relevant security events.
- Reject expired, revoked, or invalid sessions.
- Detect refresh-token reuse according to the approved policy.
- Avoid exposing credentials in URLs, application logs, or error responses.

Session behavior must be consistent across frontend and backend applications.

### 3.3 Account Status Enforcement

The backend must enforce account status.

Possible account statuses include:

- Pending Activation.
- Active.
- Suspended.
- Disabled.

An account that is not permitted to authenticate must not gain access merely because the frontend still contains an old session or cached user information.

Account suspension and employee employment termination must remain separate concepts.

Terminating an employee must trigger the appropriate Organization account access restrictions without automatically deleting historical employee records.

## 4. Server-Side Authorization

Authorization must be enforced by the backend.

Frontend route guards, hidden buttons, navigation visibility, and disabled actions are usability features only.

### 4.1 Authorization Requirements

Every protected API operation must verify:

- Authentication.
- Authentication context.
- Required permission.
- Resource ownership.
- Organization scope where applicable.
- Relevant business rules.
- Account and organization status where applicable.

### 4.2 Role and Permission Security

The system may use Role-Based Access Control (RBAC).

Security requirements:

- Roles must represent permission bundles.
- Backend permission identifiers must be authoritative.
- Role names supplied by the frontend must not be trusted.
- Users must not assign permissions to themselves.
- Unauthorized role or permission changes must be rejected.
- Permission changes must be auditable.
- Privileged actions must require appropriate authorization.

### 4.3 Employee Self-Service Security

Employee self-service must enforce resource ownership.

Examples:

- An employee may view their own permitted attendance records.
- An employee must not access another employee's private information by changing a URL or resource ID.
- An employee must not approve their own leave request unless an explicitly approved business rule allows it.
- An employee must not access restricted payroll records belonging to another employee.

### 4.4 Platform Authorization

Platform permissions must be separate from Organization permissions.

Platform administrators must only perform actions authorized by their Platform permissions.

Platform access to organization information must follow explicitly defined and auditable administrative workflows.

## 5. Tenant Isolation

Tenant isolation is a critical security requirement.

Every Organization-owned record must have a reliable relationship to exactly one organization.

### 5.1 Tenant Context

The backend must derive Organization context from the authenticated Organization account.

The backend must never trust a client-supplied `organizationId` as proof of access.

Organization context must be enforced across:

- Database reads.
- Database writes.
- Updates and deletions.
- Search and filtering.
- Pagination.
- Reports and exports.
- File operations.
- Background jobs.
- Notifications.
- Audit queries.
- Cached data.

### 5.2 Cross-Tenant Protection

The backend must reject attempts to access or modify resources belonging to another organization.

Related records must also be validated.

For example:

An attendance record belonging to Organization A must not reference an employee belonging to Organization B.

### 5.3 Tenant Isolation in Shared Services

Shared services must preserve tenant isolation.

Examples:

- File Storage must enforce organization ownership.
- Notifications must restrict access to their intended recipients.
- Background Jobs must execute with a validated organization context.
- Audit queries must enforce appropriate organization scope.
- Cache keys must not allow data from different organizations to overlap.
- Exports must include only authorized organization data.

### 5.4 Platform-Level Access

Platform-level access must not become an unrestricted bypass of tenant security.

Any cross-organization administrative access must be explicitly authorized, limited to its intended purpose, and auditable.

Related document: `03-multi-tenancy/tenant-isolation.md`.

## 6. Input Validation and Output Handling

All untrusted input must be validated by the backend.

### 6.1 Input Validation

The backend must validate:

- Request bodies.
- URL parameters.
- Query parameters.
- Uploaded file metadata and content.
- Data types.
- Required fields.
- String lengths.
- Numeric ranges.
- Enumerated values.
- Date and time formats.
- Related resource identifiers.

Validation must occur before inappropriate business processing.

### 6.2 Mass Assignment Protection

The backend must not blindly copy client-provided objects into database records.

Only explicitly permitted fields may be accepted for each operation.

Sensitive fields such as:

- Organization ownership.
- Account status.
- Role assignments.
- Permission assignments.
- Payroll approval state.
- Employee ownership.
- Audit metadata.

must be controlled by backend logic.

### 6.3 Output Handling

The application must:

- Avoid exposing internal server errors.
- Avoid returning password hashes or authentication secrets.
- Avoid exposing private information unnecessarily.
- Return only fields the requesting account is authorized to access.
- Safely handle user-generated content.
- Prevent unsafe HTML or script execution.
- Use appropriate output encoding and sanitization.

### 6.4 Frontend and Backend Validation

Frontend validation improves usability.

Backend validation is authoritative.

No security-sensitive validation may depend only on the frontend.

## 7. Password and Token Protection

### 7.1 Password Security

Passwords must be:

- Hashed using an appropriate password-hashing algorithm.
- Never stored in plaintext.
- Never returned in API responses.
- Never included in logs.
- Protected against brute-force attempts.

The Authentication document currently recommends Argon2id for password hashing.

Its final parameters must be selected and reviewed during implementation.

### 7.2 Password Reset

Password reset must use a secure process.

Requirements:

- Use cryptographically secure reset tokens.
- Store reset-token hashes rather than reusable plaintext tokens.
- Use single-use tokens.
- Apply expiration.
- Invalidate the token after successful use.
- Avoid revealing whether an account exists through reset responses.
- Revoke relevant existing sessions after password reset according to the approved policy.

### 7.3 Access and Refresh Tokens

Token security requirements:

- Generate credentials using cryptographically secure randomness where applicable.
- Validate token signatures and expiration.
- Validate the expected authentication context.
- Protect refresh credentials.
- Support revocation.
- Prevent refresh-token reuse according to the approved policy.
- Avoid putting sensitive information in token payloads.
- Never accept a Platform credential as an Organization credential or vice versa.

Exact token format, signing algorithm, claims, key rotation, and expiration values remain governed by the Authentication document and implementation decisions.

## 8. File Upload Validation and Private Access

Uploaded files may contain confidential employee and organizational information.

File security must be enforced by the backend.

### 8.1 Upload Validation

The backend must validate:

- Actual file content.
- Allowed file types.
- File size.
- File extension consistency.
- Upload authorization.
- Organization ownership.
- Associated resource ownership.
- File-processing requirements.

The frontend's file validation is not sufficient.

### 8.2 Private File Access

Private documents must not be publicly accessible by default.

Requirements:

- File access must require appropriate authorization.
- Organization ownership must be checked.
- Employee-specific ownership must be checked where applicable.
- Private file URLs must not provide unrestricted permanent access.
- File metadata must not expose sensitive storage details unnecessarily.
- Unauthorized users must not download files by guessing file identifiers.

### 8.3 File Storage Security

- Protect storage-provider credentials.
- Use appropriate access policies.
- Restrict file deletion and replacement.
- Maintain relevant file ownership metadata.
- Handle incomplete uploads safely.
- Define retention and deletion rules.
- Consider malware scanning for relevant uploaded content.

Related document: `08-platform-services/shared-services-catalogue.md`.

## 9. Rate Limiting and Abuse Prevention

The system must protect sensitive endpoints and application resources against abuse.

### 9.1 Sensitive Operations

Rate limiting should be considered for:

- Login.
- Password reset.
- Account activation.
- Token refresh.
- Invitation creation.
- File uploads.
- Search.
- Expensive reports and exports.
- Other resource-intensive operations.

### 9.2 Abuse Prevention

The system should protect against:

- Brute-force login attempts.
- Credential stuffing.
- Excessive API requests.
- Automated account abuse.
- Spam invitations.
- Repeated expensive operations.
- Malformed or oversized requests.
- Unauthorized resource enumeration.

### 9.3 Rate-Limit Behavior

The system should:

- Apply appropriate limits based on operation sensitivity.
- Return consistent rate-limit responses.
- Avoid unnecessarily exposing internal security rules.
- Monitor repeated abuse patterns.
- Apply temporary restrictions where appropriate.
- Avoid allowing one organization to consume disproportionate shared resources.

Exact rate limits and restriction policies remain open.

## 10. Auditability of Sensitive Actions

Important security and business operations must be auditable.

Examples include:

- Successful and failed authentication events.
- Session creation and revocation.
- Password changes and resets.
- Role and permission changes.
- Employee creation and deactivation.
- Employee data changes.
- Attendance corrections.
- Leave approvals and rejections.
- Payroll changes and publication.
- File access or administrative file operations where required.
- Organization suspension and reactivation.
- Subscription changes.
- Platform administrative actions.

### 10.1 Audit Requirements

Audit records should capture relevant information, including:

- Actor.
- Authentication context.
- Organization where applicable.
- Action.
- Affected resource.
- Timestamp.
- Relevant change summary.
- Request or correlation ID.

The final audit schema remains open.

### 10.2 Audit Protection

- Ordinary users must not modify audit records.
- Access to audit records must be permission-controlled.
- Sensitive information must not be unnecessarily recorded.
- Audit records must be protected against unauthorized deletion or modification.
- Retention requirements must be defined.

### 10.3 Audit Versus Operational Logs

Audit Logging and application logging serve different purposes.

- Audit logs record who performed important actions and what happened.
- Application logs help diagnose application behavior and failures.

They must not be treated as interchangeable systems.

## 11. Secrets and Environment Configuration

Secrets must be protected across development, staging, and production.

### 11.1 Secrets

Examples include:

- Database credentials.
- JWT signing keys.
- Email-provider credentials.
- File-storage credentials.
- Third-party API keys.
- Encryption keys.
- Other private integration credentials.

Requirements:

- Never commit secrets to source control.
- Never expose private secrets in frontend code.
- Use appropriate environment or secret-management facilities.
- Restrict secret access.
- Rotate compromised credentials.
- Avoid logging secrets.
- Separate credentials between environments.

### 11.2 Environment Configuration

The system should support separate environments:

- Development.
- Staging.
- Production.

Requirements:

- Environment-specific configuration must be controlled.
- Production credentials must not be reused in development.
- Configuration values must be validated at startup where appropriate.
- Unsafe defaults must not be used in production.
- Public frontend configuration must not contain private credentials.

### 11.3 Key Management

Signing and encryption keys must have defined ownership, access, storage, and rotation procedures.

The exact key-management implementation remains open.

## 12. Data Retention, Backup, and Recovery Protection

The system stores sensitive and historically important information.

Data must be protected throughout its lifecycle.

### 12.1 Data Retention

The architecture must define retention rules for:

- User accounts.
- Employee records.
- Attendance history.
- Leave history.
- Payroll information.
- Uploaded documents.
- Audit logs.
- Authentication sessions.
- Notifications.
- Operational logs.

Retention must consider business requirements, applicable legal obligations, and privacy requirements.

### 12.2 Historical Data Preservation

Important historical records must not be deleted merely because:

- An employee is terminated.
- An account is suspended.
- An organization is suspended.
- An organization subscription expires.
- A user loses a particular permission.

The system must distinguish between disabling access and deleting historical business records.

### 12.3 Backup Protection

Backups must:

- Be protected from unauthorized access.
- Use appropriate encryption.
- Have controlled access permissions.
- Be stored separately from the primary application environment where appropriate.
- Follow a defined backup schedule.
- Have retention policies.
- Be monitored for successful completion.

### 12.4 Recovery

The system must define:

- Backup frequency.
- Recovery procedures.
- Recovery Point Objective (RPO).
- Recovery Time Objective (RTO).
- Backup restoration testing.
- Disaster recovery responsibilities.

Exact targets remain open.

A backup must not be considered reliable until restoration has been tested.

## 13. Dependency and Vulnerability Management

The application depends on third-party packages, libraries, services, and infrastructure.

These dependencies must be managed securely.

### 13.1 Dependency Management

Requirements:

- Use trusted package sources.
- Review dependency changes.
- Keep dependencies reasonably up to date.
- Avoid unnecessary packages.
- Use lockfiles.
- Review dependency permissions and behavior.
- Monitor known vulnerabilities.

### 13.2 Vulnerability Handling

The project should establish a process for:

- Detecting vulnerabilities.
- Assessing severity and exposure.
- Prioritizing remediation.
- Applying security updates.
- Testing fixes.
- Recording unresolved risks.
- Monitoring critical dependencies.

### 13.3 External Integrations

External services must be treated as untrusted boundaries.

Examples include:

- Email providers.
- File-storage providers.
- Monitoring platforms.
- Payment providers if introduced later.

Requirements:

- Protect integration credentials.
- Validate external responses.
- Apply timeouts.
- Handle failures safely.
- Avoid exposing sensitive information unnecessarily.
- Restrict permissions granted to external services.

## 14. Frontend Security Requirements

The frontend must follow the approved authentication and authorization architecture.

Requirements:

- Do not store authentication tokens in localStorage or sessionStorage.
- Use the approved secure cookie and session approach.
- Do not trust frontend route guards as authorization.
- Do not trust frontend permission checks as security enforcement.
- Avoid rendering untrusted HTML.
- Protect against cross-site scripting.
- Apply CSRF protection where required by the authentication design.
- Do not expose secrets in frontend build artifacts.
- Clear sensitive application state after logout.
- Avoid displaying data outside the user's authorized scope.

The backend remains authoritative for all protected operations.

Related document: `07-frontend/frontend-architecture.md`.

## 15. API and Database Security

### 15.1 API Security

All API endpoints must:

- Validate incoming data.
- Enforce authentication where required.
- Enforce authorization.
- Apply tenant isolation.
- Use appropriate HTTP methods and status codes.
- Protect sensitive operations.
- Apply rate limiting where necessary.
- Avoid exposing internal implementation details.
- Handle errors consistently.

### 15.2 Database Security

The database must:

- Require authenticated connections.
- Restrict access to trusted application services.
- Use appropriate database permissions.
- Protect credentials.
- Avoid unrestricted public access.
- Support secure backup and recovery.
- Use indexes and constraints appropriate to data integrity.
- Preserve tenant ownership relationships.

Application users must not have direct database access.

Database administrative access must be restricted and controlled.

## 16. Account and Organization Lifecycle Security

Security requirements must apply throughout the account and organization lifecycle.

### Account lifecycle

- Account activation must require a valid invitation or approved activation process.
- Suspended accounts must not continue using unauthorized sessions.
- Disabled accounts must not authenticate.
- Password reset must follow secure token procedures.
- Account deletion must follow approved retention and privacy rules.

### Employee lifecycle

- Employee termination must trigger appropriate account access restrictions.
- Historical attendance, leave, and payroll records must be preserved according to retention rules.
- Terminated employees must not retain unauthorized Employee Experience access.

### Organization lifecycle

- Suspended organizations must follow defined access restrictions.
- Organization reactivation must require appropriate authorization.
- Organization archival must preserve required historical information.
- Subscription expiration must not automatically cause uncontrolled deletion of organization data.

## 17. Security in Background Jobs

Background jobs must follow the same security requirements as normal API operations.

Requirements:

- Validate job origin and purpose.
- Establish trusted organization context.
- Validate resource ownership.
- Avoid trusting arbitrary client-provided identifiers.
- Restrict job execution permissions.
- Avoid exposing sensitive job payloads.
- Prevent unauthorized job creation or execution.
- Record security-relevant job actions.
- Make retry operations safe and controlled.

A background job must not become a way to bypass tenant isolation or business authorization.

## 18. Security Monitoring and Incident Response

The system should support detection and investigation of security incidents.

Potential security events include:

- Repeated failed logins.
- Suspicious token refresh activity.
- Unauthorized access attempts.
- Cross-organization access attempts.
- Unexpected permission changes.
- Unusual file-access patterns.
- Unexpected administrative actions.
- External provider credential failures.

The project must establish procedures for:

- Incident identification.
- Severity assessment.
- Containment.
- Credential revocation or rotation.
- Investigation.
- Recovery.
- Incident documentation.
- Post-incident review.

Detailed monitoring rules and incident response procedures remain open.

## 19. Open Security Decisions

| ID | Decision | Status |
|---|---|---|
| SEC-001 | Detailed threat model and threat analysis | Open |
| SEC-002 | Security acceptance criteria per module | Open |
| SEC-003 | Final authentication and session configuration | Governed by Authentication document |
| SEC-004 | Token signing and key rotation strategy | Open |
| SEC-005 | MFA requirements and rollout | Open |
| SEC-006 | Login and API rate-limit thresholds | Open |
| SEC-007 | File malware scanning requirements | Open |
| SEC-008 | Encryption at rest and key management approach | Open |
| SEC-009 | Data retention periods | Open |
| SEC-010 | Backup frequency and retention | Open |
| SEC-011 | Recovery Point Objective (RPO) | Open |
| SEC-012 | Recovery Time Objective (RTO) | Open |
| SEC-013 | Audit event catalogue and retention | Open |
| SEC-014 | Security monitoring and alerting tools | Open |
| SEC-015 | Vulnerability scanning and remediation policy | Open |
| SEC-016 | Incident response procedure | Open |
| SEC-017 | Security testing requirements | Open |
| SEC-018 | Privacy and applicable legal compliance requirements | Open |

## 20. Related Architecture Documents

This document must remain consistent with:

- `00-foundation/architecture-charter.md`
- `01-system-architecture/system-context.md`
- `01-system-architecture/module-boundaries-and-dependencies.md`
- `02-identity-and-access/identity-model.md`
- `02-identity-and-access/authentication.md`
- `02-identity-and-access/authorization-model.md`
- `02-identity-and-access/permission-matrix-template.md`
- `03-multi-tenancy/tenant-isolation.md`
- `03-multi-tenancy/entity-relationship-principles.md`
- `04-database/database-design-standards.md`
- `04-database/relationships-and-constraints.md`
- `05-api/api-standards.md`
- `06-workflows/workflow-catalogue.md`
- `07-frontend/frontend-architecture.md`
- `08-platform-services/shared-services-catalogue.md`
- `09-security-and-operations/operations-and-deployment.md`

## 21. Approval Criteria

This document may be approved when:

- Authentication and session security requirements are established.
- Server-side authorization requirements are clear.
- Tenant isolation requirements are consistent across all modules.
- Input validation and output-handling requirements are documented.
- Password and token protection requirements are established.
- File security requirements are defined.
- Rate limiting and abuse prevention requirements are documented.
- Sensitive actions are auditable.
- Secrets and environment configuration are protected.
- Data retention, backup, and recovery requirements are established.
- Dependency and vulnerability management responsibilities are defined.
- Outstanding threat-modeling and security decisions are documented.

**Final Status:** Draft — Under Review
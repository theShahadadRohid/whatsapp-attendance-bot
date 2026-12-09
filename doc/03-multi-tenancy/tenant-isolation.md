# Multi-Tenancy and Tenant Isolation

**Status:** Draft

## 1. Purpose

This document defines how the Workforce SaaS separates organization data and prevents unauthorized access between organizations.

The system is a multi-tenant application. Multiple organizations use the same application and infrastructure, but each organization must have access only to its own authorized data.

Tenant isolation is a core security requirement, not an optional feature.

## 2. Core rule

Every organization-owned record must have an explicit and enforceable relationship with exactly one organization.

This relationship may be:

- Direct: The record stores its own `organizationId`.
- Indirect: The record belongs to a parent record that has a validated organization relationship.

Indirect ownership is allowed only when the parent relationship is reliable, enforced, and validated whenever the record is accessed or modified.

The backend must never rely on the frontend to establish tenant ownership.

## 3. Organization identity and tenant context

Each organization account belongs to exactly one organization.

When an organization account authenticates, the backend must establish its organization context from the authenticated account's trusted server-side identity.

The organization context must not be determined solely by:

- A client-supplied `organizationId`.
- A URL parameter.
- A request body.
- A query parameter.
- A frontend-selected organization.

The backend must establish the tenant context before processing organization-protected operations.

### Required behavior

1. Authenticate the organization account.
2. Retrieve its associated organization identity.
3. Establish the authorized organization context.
4. Use that context for all organization-owned operations.
5. Reject attempts to access resources outside that context.

An organization account must never switch its tenant context to another organization.

## 4. Organization-owned data

All organization-specific data must be isolated.

Examples include:

- Organization profiles and settings.
- Employee accounts and employee profiles.
- Departments and designations.
- Work locations.
- Attendance records.
- Attendance policies.
- Schedules and holidays.
- Leave requests and leave policies.
- Payroll records and payroll settings.
- Employee documents.
- Organization announcements.
- Reports and exports.
- Organization audit records.
- Organization-specific notifications.

The final database collection catalogue will identify the ownership relationship for every collection.

## 5. Database access requirements

Every database operation involving organization-owned data must enforce tenant scope.

### 5.1 Read operations

Database queries must return only records belonging to the authenticated account's organization.

### 5.2 Create operations

The backend must assign the organization ownership relationship using the trusted tenant context.

The client must not be allowed to create records under another organization by supplying a different organization ID.

### 5.3 Update operations

The backend must verify that the target record belongs to the authenticated organization's scope before updating it.

### 5.4 Delete operations

The backend must verify organization ownership before deleting or archiving a record.

### 5.5 Search and filtering

Search, pagination, filtering, sorting, and reporting must all preserve tenant boundaries.

A search request must never return another organization's records.

## 6. Related record validation

When one organization-owned record references another record, the backend must verify that both belong to the same organization.

Examples:

- An attendance record must reference an employee from the same organization.
- A leave request must reference an employee from the same organization.
- An employee must reference a department belonging to the same organization.
- A schedule assignment must reference an employee and schedule within the same organization.
- A payroll record must reference an employee within the same organization.

A valid database ID alone does not prove that the referenced record is accessible.

The backend must validate both record existence and organization ownership.

## 7. Tenant isolation enforcement architecture

Tenant isolation must be enforced consistently across the backend.

The architecture should define a reusable enforcement pattern rather than allowing each module to implement tenant checks differently.

The following responsibilities must be covered:

- Authentication establishes the account identity.
- Tenant context identifies the account's authorized organization.
- Authorization checks the required permissions.
- Service and data-access layers enforce organization scope.
- Database operations preserve ownership relationships.

The exact repository and service enforcement pattern remains an implementation design decision.

However, individual modules must not bypass the shared tenant-isolation rules.

## 8. Unique constraints and relationships

Database constraints must account for organization ownership where appropriate.

For example, if department names only need to be unique within an organization, uniqueness should be enforced using both the organization identity and department name.

The database design must evaluate:

- Organization-scoped unique indexes.
- Compound indexes involving `organizationId`.
- Required ownership fields.
- Valid parent-child relationships.
- Referential integrity and deletion behavior.
- Duplicate records across different organizations.

The same value may legitimately exist in multiple organizations when the business rules allow it.

## 9. File and document isolation

Tenant isolation also applies to uploaded files and stored documents.

Examples include:

- Employee profile photos.
- Employee documents.
- Organization documents.
- Attendance attachments.
- Payroll documents.

Required controls:

- Associate organization-owned files with their organization.
- Validate file ownership before access.
- Prevent users from retrieving another organization's private files.
- Avoid exposing unrestricted storage paths as proof of authorization.
- Validate file access through authorized backend operations or appropriately scoped temporary access.
- Include organization ownership in file-management operations.

The file storage architecture must follow the same tenant boundaries as the database.

## 10. Reports, exports, and downloads

Reports and exports must follow tenant isolation rules.

The backend must:

- Restrict report queries to the authenticated organization's data.
- Validate export requests and filters.
- Ensure generated files contain only authorized records.
- Protect downloaded files against cross-tenant access.
- Preserve tenant context when generating reports asynchronously.

An export must never become a way to bypass normal resource-level authorization.

## 11. Background jobs and asynchronous processing

Background jobs must preserve tenant context.

Examples include:

- Automated attendance processing.
- Attendance reminders.
- Leave notifications.
- Payroll processing.
- Report generation.
- Scheduled tasks.
- Employee notifications.

Every organization-specific background job must carry or securely resolve its organization identity.

A job must not process records from unrelated organizations accidentally.

Background workers must validate the organization context before accessing tenant-owned records.

## 12. Cache and search isolation

If caching or a dedicated search system is introduced, tenant isolation must be maintained there as well.

Requirements:

- Cache keys must account for organization identity when storing tenant-specific data.
- Search indexes must preserve organization ownership.
- Search queries must enforce tenant filters.
- Cached responses must not be reused across organizations without appropriate isolation.
- Cache invalidation must not expose stale or unauthorized data.

## 13. Audit and monitoring

Tenant context must be included in relevant organization-level audit events.

Audit records should identify:

- Organization ID.
- Acting account.
- Affected resource.
- Action performed.
- Timestamp.
- Result.
- Relevant request or job information.

The system should monitor and record suspicious cross-tenant access attempts.

Security monitoring must not expose private organization data through logs.

## 14. Platform access and tenant boundaries

Platform accounts operate in a separate authorization context.

Platform-level access does not automatically grant unrestricted access to organization-owned records.

If platform support or operational staff need access to organization data, a separate controlled process must be designed.

That process should define:

- Who may request access.
- Who may approve access.
- Which organization and resources may be accessed.
- Whether access is temporary.
- What actions are permitted.
- How access is recorded and reviewed.

This access model remains an open design decision.

## 15. Global shared catalogue data

Some information may be shared across organizations rather than owned by a specific organization.

Potential examples include:

- Country lists.
- Currency definitions.
- Time zone definitions.
- Standard system-level reference data.

The architecture must distinguish:

1. **Platform-owned data:** Managed centrally by the platform.
2. **Organization-owned data:** Private to one organization.
3. **Global reference data:** Shared read-only information, where approved.

Shared data must not accidentally become a way to expose organization-specific information.

Whether organizations need custom copies or overrides of shared catalogue data remains an open decision.

## 16. Cross-tenant security testing

Tenant isolation must be tested throughout development.

The test strategy must include:

- Attempting to read another organization's records.
- Attempting to update another organization's records.
- Attempting to delete another organization's records.
- Supplying another organization's ID in request bodies or query parameters.
- Referencing another organization's employee or parent record.
- Accessing another organization's files.
- Requesting cross-tenant reports and exports.
- Searching for records belonging to another organization.
- Executing background jobs with invalid tenant context.
- Attempting to access tenant data through platform and organization authorization contexts.

All unauthorized cross-tenant operations must be denied.

Tenant-isolation tests must be included in the security verification process before production release.

## 17. Open design decisions

The following decisions must be finalized:

1. Exact tenant-context resolution strategy.
2. How organization identity is represented in authenticated sessions or tokens.
3. The shared repository/service enforcement pattern.
4. Which collections store `organizationId` directly.
5. Which records may use validated parent-based ownership.
6. Organization-scoped unique index standards.
7. File storage isolation and access strategy.
8. Cache and search isolation strategy.
9. Background job tenant-context strategy.
10. Whether global shared catalogue data is required.
11. Whether organizations can customize or override shared catalogue data.
12. Whether platform support access to tenant data is permitted and under what controls.

## 18. Architecture constraints

The implementation must follow these rules:

- Every organization-owned record must have enforceable organization ownership.
- Each organization account belongs to one organization only.
- Tenant context must be established by the backend.
- Client-supplied organization IDs must never establish authorization.
- Every database operation must preserve tenant scope.
- Related records must be validated against the same organization.
- Files, exports, search, caching, and background jobs must preserve tenant isolation.
- Platform and organization authorization contexts must remain separate.
- Cross-tenant access must be denied and tested.
- No module may bypass the shared tenant-isolation architecture.

## 19. Approval criteria

This document can be approved when:

- Tenant ownership rules are accepted.
- Server-side tenant resolution is defined.
- Database access enforcement responsibilities are clear.
- File and background job isolation requirements are accepted.
- Shared catalogue data requirements are decided.
- Cross-tenant security testing requirements are accepted.
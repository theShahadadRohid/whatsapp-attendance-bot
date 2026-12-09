# Database Design Standards

**Status:** Draft

## 1. Purpose

This document defines the standards for designing and documenting database collections in the Workforce SaaS.

Every collection must follow consistent rules for:

- Structure and field definitions.
- Entity relationships.
- Organization ownership.
- Validation and constraints.
- Indexing and query performance.
- Data lifecycle.
- Historical record preservation.
- Security and privacy.
- Migration and backfill.

These standards apply to platform-owned, organization-owned, and shared reference collections.

## 2. Database technology and design approach

The database architecture must support:

- Multi-tenant organization data.
- Consistent entity relationships.
- Reliable data validation.
- Efficient queries.
- Historical record preservation.
- Secure access patterns.
- Future module expansion.

The database technology and exact implementation details will be finalized in the system architecture.

Collection design must remain consistent regardless of the specific module that owns the data.

## 3. Collection documentation requirements

Every collection must have a documented design before implementation.

The documentation must include:

| Requirement | Description |
|---|---|
| Collection name | Official database collection name |
| Purpose | What information the collection stores |
| Owning module | Module responsible for the collection |
| Ownership type | Platform, Organization, or Shared |
| Fields | Field names and data types |
| Required status | Required or optional |
| Default values | Default values, where applicable |
| References | Related entity identifiers |
| Cardinality | Relationship between entities |
| Tenant ownership | Organization ownership and enforcement |
| Indexes | Unique, compound, and performance indexes |
| Validation | Database and application-level constraints |
| Lifecycle | Creation, activation, deactivation, and archival |
| Deletion behavior | Hard-delete, soft-delete, or archival rules |
| Retention | Data retention and privacy requirements |
| Migration | Existing-data migration and backfill requirements |

No collection should be implemented without understanding its ownership and relationship requirements.

## 4. Naming conventions

Database naming must remain consistent across the system.

Recommended conventions:

- Collection names: plural, lowercase.
- Field names: camelCase.
- Internal identifiers: `_id`.
- Reference fields: use the referenced entity name followed by `Id`.
- Organization ownership: `organizationId`.
- Creation timestamp: `createdAt`.
- Update timestamp: `updatedAt`.

Examples:

| Purpose | Recommended name |
|---|---|
| Employee collection | `employees` |
| Attendance collection | `attendanceRecords` |
| Leave collection | `leaveRequests` |
| Employee reference | `employeeId` |
| Organization reference | `organizationId` |
| Department reference | `departmentId` |

The same entity and field names should be used consistently across modules and API contracts where applicable.

## 5. Identifier standards

Every entity must have a stable internal identifier.

Requirements:

- Identifiers must remain stable throughout the entity lifecycle.
- Identifiers must not depend on editable information.
- References must use the appropriate identifier.
- Public business identifiers must remain separate from internal database identifiers.
- IDs must not be treated as proof of authorization.

Examples:

- `organizationId`
- `employeeId`
- `departmentId`
- `attendanceRecordId`
- `leaveRequestId`

The final identifier-generation strategy will be defined in the technical database design.

## 6. Field and data type standards

Every field must have a documented data type and purpose.

Field definitions must specify:

- Field name.
- Data type.
- Required or optional status.
- Default value.
- Allowed values or validation constraints.
- Whether the field can be modified after creation.
- Whether the field contains sensitive information.

Avoid storing multiple unrelated values in a single field.

Use appropriate data types for dates, numbers, booleans, references, arrays, and structured objects.

The design must also define how empty, missing, and null values are treated.

## 7. Timestamp standards

Collections must use consistent timestamp conventions.

Recommended standard fields:

- `createdAt`: When the record was created.
- `updatedAt`: When the record was last updated.

Where required, additional timestamps may include:

- `deletedAt`
- `archivedAt`
- `activatedAt`
- `suspendedAt`
- `terminatedAt`
- `approvedAt`
- `rejectedAt`

Requirements:

- Store timestamps using a consistent UTC-based representation.
- Use server-generated timestamps for authoritative business events.
- Do not trust client timestamps for security-sensitive or business-critical events.
- Display dates and times according to the organization's configured time zone.
- Preserve the original event time when historical records are retained.

Organization-local time must not replace the authoritative stored timestamp.

## 8. Organization ownership and tenant isolation

Every organization-owned collection must have an explicit and enforceable ownership relationship.

The preferred design is to store `organizationId` directly on organization-owned records.

Parent-based ownership may be used only when the relationship is reliable and tenant ownership can be validated consistently.

Requirements:

- Every organization-owned record must belong to one organization.
- The backend must assign or validate organization ownership.
- Client-supplied organization IDs must not establish access rights.
- Queries must be scoped to the authenticated organization's context.
- Related records must be validated against the same organization.
- Unique indexes must include organization scope when uniqueness is organization-specific.

Tenant isolation must apply to reads, creates, updates, deletes, searches, exports, and background jobs.

## 9. Relationship and reference standards

Every reference must have a documented purpose and relationship.

The design must specify:

- Referenced collection.
- Reference field.
- Required or optional relationship.
- Expected cardinality.
- Ownership compatibility.
- Validation requirements.
- Deletion behavior.

Examples:

- An attendance record references an employee.
- A leave request references an employee.
- An employee references a department.
- A payroll record references an employee.

The backend must validate that referenced records exist and belong to the correct organization.

Database references alone do not provide authorization.

## 10. Index standards

Every collection must document its required indexes.

Indexes should support:

- Frequently used queries.
- Organization-scoped filtering.
- Sorting and pagination.
- Common reference lookups.
- Uniqueness requirements.
- Background processing.

### Unique indexes

Unique constraints must follow actual business rules.

For example, if employee codes must be unique only within an organization, uniqueness should be scoped by organization.

### Compound indexes

Compound indexes should be used when queries frequently filter or sort using multiple fields.

Potential examples:

- `organizationId` + `employeeCode`
- `organizationId` + `employeeId`
- `organizationId` + `createdAt`
- `organizationId` + `status`

These are examples only. Actual indexes must be based on documented query patterns.

Avoid creating unnecessary indexes because indexes also increase storage and write costs.

## 11. Validation standards

Validation must exist at the appropriate layers.

### 11.1 API validation

Validates incoming request data, including:

- Required fields.
- Data types.
- Allowed formats.
- Input length.
- Allowed values.
- Request structure.

### 11.2 Business-rule validation

Validates business conditions, including:

- Whether an employee can submit a request.
- Whether an attendance action is permitted.
- Whether a leave request can be approved.
- Whether a department can be assigned.
- Whether a lifecycle transition is valid.

### 11.3 Database validation

Protects data integrity through:

- Required fields.
- Data types.
- Unique constraints.
- Indexes.
- Schema validation where supported.
- Relationship constraints where supported.

### 11.4 Authorization validation

Determines whether the authenticated account is allowed to perform the requested action on the resource.

Authorization must remain independent of database validation.

Passing one validation layer does not replace the others.

## 12. Lifecycle and status standards

Every collection must document its lifecycle.

Where applicable, the design must define:

- Initial state.
- Available states.
- Allowed transitions.
- Who can trigger each transition.
- Required conditions.
- Associated timestamps.
- Effects on related records.

Status values must have consistent meanings.

Avoid reusing one generic status field for unrelated concepts.

For example:

- Account status is different from employment status.
- Leave request status is different from employee status.
- Attendance status is different from account status.

The final status catalogues will be documented in the relevant module designs.

## 13. Soft deletion and archival

Every collection must define whether records can be deleted or archived.

The design must distinguish:

### Hard deletion

Permanently removes a record.

Use only when deletion is permitted and safe.

### Soft deletion

Marks a record as deleted without immediately removing its stored data.

Possible fields include:

- `isDeleted`
- `deletedAt`
- `deletedBy`

### Archival

Moves a record out of normal operational use while preserving historical information.

Possible fields include:

- `isArchived`
- `archivedAt`
- `archivedBy`

These field names are examples; the final implementation should use one consistent convention.

Deletion and archival must not break historical relationships or remove information required by business records.

## 14. Historical data preservation

Historical business records must remain meaningful when related entities change.

Examples:

- An employee's department may change without rewriting old attendance records.
- An employee may be terminated without deleting payroll history.
- An organization may be archived without automatically removing its historical records.
- A designation change must not silently rewrite historical documents.

Where necessary, records should preserve relevant historical values or references.

The system must document which information represents current state and which information represents historical state.

## 15. Data duplication and denormalization

Avoid duplicating authoritative data across collections unless there is a documented reason.

If denormalization is required for performance, historical snapshots, or reporting, the design must document:

- Why the duplicated data is needed.
- Which collection is the authoritative source.
- When duplicated values are created or updated.
- Whether values can change later.
- How consistency is maintained.
- How outdated values are handled.

Examples may include:

- Employee name snapshots on historical documents.
- Payroll calculation snapshots.
- Frequently accessed summary information.

Duplicated information must not create conflicting sources of truth.

## 16. Sensitive data and privacy

Every collection must identify sensitive information.

Examples include:

- Password-related data.
- Personal employee information.
- Payroll information.
- Identity documents.
- Private employment records.
- Authentication tokens and session data.

Requirements:

- Store only information required for the product.
- Never store plaintext passwords.
- Restrict sensitive fields to authorized access.
- Avoid exposing sensitive information in logs.
- Define retention and deletion rules.
- Protect file and document references.
- Apply tenant isolation to all private information.

The security and privacy design must define additional controls for particularly sensitive collections.

## 17. Migration and backfill standards

Every collection design must consider existing data and future schema changes.

Migration documentation must specify:

- Source collection or data structure.
- Target structure.
- Field mapping.
- Default values.
- Missing or invalid data handling.
- Organization ownership backfill.
- Reference validation.
- Duplicate detection.
- Data integrity checks.
- Rollback or recovery strategy.

Existing records must not be assigned to an organization based on guesses.

Migration must verify organization ownership and relationships before records become available through the new application.

Schema changes must be planned to avoid unnecessary data loss or service disruption.

## 18. Collection design template

Use this template when documenting each collection.

### Collection: `[collectionName]`

**Owning module:** TBD

**Ownership type:** Platform / Organization / Shared

**Purpose:** TBD

**Lifecycle:** TBD

| Field | Data type | Required | Default | Description |
|---|---|---|---|---|
| `_id` | TBD | Yes | TBD | Internal identifier |
| `organizationId` | TBD | Conditional | Server-assigned | Organization ownership |
| `createdAt` | Date | Yes | Server-generated | Creation timestamp |
| `updatedAt` | Date | Yes | Server-generated | Last update timestamp |

### Relationships

| Reference field | Target collection | Cardinality | Required | Validation |
|---|---|---|---|---|
| TBD | TBD | TBD | TBD | TBD |

### Indexes

| Index fields | Unique | Purpose |
|---|---|---|
| TBD | TBD | TBD |

### Validation rules

- TBD

### Lifecycle and deletion

- Allowed statuses: TBD
- Allowed transitions: TBD
- Soft-delete/archive behavior: TBD
- Retention requirements: TBD

### Migration requirements

- Source data: TBD
- Backfill requirements: TBD
- Validation and recovery: TBD

## 19. Open design decisions

The following decisions will be finalized during detailed database design:

1. Final database technology and identifier strategy.
2. Exact collection naming and schema conventions.
3. Which collections require direct `organizationId`.
4. Which relationships use validated parent ownership.
5. Timestamp and timezone handling details.
6. Unique and compound index standards.
7. Soft-delete and archival conventions.
8. Historical snapshot and denormalization rules.
9. Sensitive data retention requirements.
10. Migration and backfill strategy.
11. Database-level validation capabilities.
12. Backup and recovery requirements.

## 20. Approval criteria

This document can be approved when:

- Collection documentation requirements are accepted.
- Naming and identifier conventions are accepted.
- Timestamp standards are accepted.
- Tenant ownership requirements are accepted.
- Validation responsibilities are clearly separated.
- Index and relationship documentation requirements are accepted.
- Lifecycle, deletion, and archival rules are accepted.
- Historical data preservation requirements are accepted.
- Migration and privacy requirements are accepted.
# Entity Relationship Principles

**Status:** Draft

## 1. Purpose

This document defines the general principles for designing relationships between entities in the Workforce SaaS.

It establishes how entities are owned, connected, referenced, and maintained throughout their lifecycle.

The purpose is to ensure that the database structure remains consistent, secure, maintainable, and compatible with the multi-tenant architecture.

This document defines conceptual relationship rules. Exact cardinalities, field definitions, indexes, and database constraints will be documented in the Database Design and ERD documents.

## 2. Entity ownership

Every entity must have a clearly documented owner.

An entity must belong to one of the following ownership categories:

### 2.1 Platform-owned entities

Managed by the platform.

Examples:

- Platform accounts.
- Platform roles and permissions.
- Organization registration records.
- Subscription plans.
- Platform configuration.
- Global reference data.

### 2.2 Organization-owned entities

Belong to one specific organization.

Examples:

- Organization settings.
- Employee profiles.
- Departments.
- Designations.
- Attendance records.
- Leave requests.
- Work schedules.
- Payroll records.
- Organization documents.
- Organization audit records.

Every organization-owned entity must have an enforceable organization ownership relationship.

### 2.3 Shared reference entities

Used by multiple organizations without exposing private organization data.

Examples may include:

- Country definitions.
- Currency definitions.
- Time zone definitions.
- Standard system reference lists.

The architecture must distinguish shared reference data from organization-owned records.

## 3. Identity and employment relationships

The system must distinguish authentication identity from employment identity.

These concepts must not be combined into one database entity.

### 3.1 User Account

Represents an authentication identity used to sign in.

A user account contains authentication-related information such as:

- Email or login identifier.
- Password credentials.
- Account status.
- Authentication settings.
- Session relationships.

Platform accounts and organization accounts are separate authentication identities.

### 3.2 Employee Profile

Represents an individual's employment identity within one organization.

An employee profile contains employment-related information such as:

- Employee information.
- Employee code.
- Department.
- Designation.
- Employment status.
- Joining date.
- Employment history.

An employee profile must belong to exactly one organization.

### 3.3 Organization relationship

An organization account belongs to exactly one organization.

An Organization Account may be associated with zero or one Employee Profile. An Organization Account used for employee self-service must be associated with exactly one Employee Profile. Each Employee Profile must be associated with exactly one Organization Account. Both must belong to the same organization.

An organization account used only for administrative work may exist without an employee profile.

The system must not treat an organization account as an employee profile.

### 3.4 Multiple organization employment

If one person works for multiple organizations, each organization requires a separate organization account and a separate employee profile.

Employee profiles and organization accounts must never be shared across organizations.

A single employee profile must represent employment within only one organization.

## 4. Entity relationship principles

All entity relationships must follow these rules:

1. Every relationship must have a clearly defined purpose.
2. Every entity must have a documented owner.
3. Relationships must use stable identifiers.
4. References must be explicit and consistently named.
5. Relationships must respect module ownership.
6. Cross-module references must be validated by the backend.
7. Organization-owned references must preserve tenant boundaries.
8. Relationships must not create circular ownership or ambiguous responsibility.
9. Important business relationships must be documented.
10. Historical relationships must remain understandable after records become inactive.

## 5. Stable identifiers and references

Entities must use stable identifiers that do not depend on editable business information.

For example:

- Organization ID.
- User Account ID.
- Employee Profile ID.
- Department ID.
- Attendance Record ID.
- Leave Request ID.

Email addresses, names, employee codes, and other editable values must not be treated as permanent database identities.

Business identifiers may have unique constraints where required, but they must remain separate from internal entity identifiers.

## 6. Organization ownership and relationships

Every organization-owned entity must be connected to its owning organization.

The relationship may be direct or through a validated parent entity.

Examples:

- An employee profile belongs to an organization.
- A department belongs to an organization.
- An attendance record belongs to an organization and references an employee.
- A leave request belongs to an organization and references an employee.
- A payroll record belongs to an organization and references an employee.

When records reference other records, the backend must validate that the relationship is valid within the same organization.

A valid reference ID alone does not establish authorization.

## 7. Module ownership and entity relationships

Each module must have clear ownership of the entities it creates and manages.

Examples:

| Entity | Owning module |
|---|---|
| Platform account | Platform |
| Organization | Platform |
| Organization account | Organization / Identity Services |
| Employee Profile	Organization — Employee domain |
| Department | Organization |
| Attendance record | Organization |
| Leave request | Organization |
| Payroll record | Organization |
| Employee notification | Shared Services / relevant business module |

The final entity ownership catalogue will be defined in the database collection catalogue.

A module may reference an entity owned by another module, but it must not bypass that module's business rules or ownership responsibilities.

## 8. Lifecycle management

Every entity must have a documented lifecycle.

The lifecycle must define:

- Creation.
- Activation.
- Modification.
- Deactivation.
- Suspension, where applicable.
- Archival.
- Deletion, where permitted.
- Retention requirements.

The system must distinguish between account status and business-record status.

For example:

An employee account may be suspended while the employee profile remains active.

An employee may be terminated while their account is disabled.

These are different events and must be managed independently.

## 9. Deletion, deactivation, and archival

The system must not treat every inactive record as a deleted record.

### Deactivation

Used when an entity should no longer participate in normal active operations but its information must remain available where authorized.

### Suspension

Used when access or activity must be temporarily restricted.

### Archival

Used when a record is no longer part of normal operational workflows but must be retained for historical or administrative purposes.

### Deletion

Permanent deletion should be restricted to cases where it is safe, authorized, and consistent with applicable retention requirements.

The final deletion and retention policies must be documented for each relevant entity.

## 10. Historical record preservation

Historical records must remain consistent when a related entity becomes inactive.

Examples:

- Terminating an employee must not automatically delete their attendance history.
- Disabling an employee account must not delete leave requests.
- Removing an employee from an active department must not rewrite historical attendance records.
- Archiving an organization must not automatically erase its historical business records.
- Changing an employee's designation must not incorrectly change historical payroll information.

Historical records must retain sufficient information to explain the original business event.

Where necessary, the database design may preserve historical values or references rather than relying only on current entity information.

## 11. Reference validation

Every reference between entities must be validated before it is created or modified.

Validation must consider:

- Whether the referenced entity exists.
- Whether it is active when required.
- Whether it belongs to the correct organization.
- Whether the acting account is authorized to reference it.
- Whether the relationship is valid under business rules.

Examples:

- An employee cannot be assigned to a department from another organization.
- An attendance record cannot reference an employee from another organization.
- A leave request cannot be assigned to an unrelated employee.
- An organization account cannot be linked to an employee profile belonging to another organization.

These rules must be enforced by the backend.

## 12. Relationship changes

Changes to important relationships must follow controlled business rules.

Examples include:

- Moving an employee to another department.
- Changing an employee's designation.
- Changing an employee's manager.
- Reassigning an employee to a different work location.
- Changing an employee's employment status.

The system must consider whether the change should affect only future operations or also historical records.

Historical business events must not be silently rewritten because a current relationship changes.

## 13. Organization deactivation and archival

Organization lifecycle management must consider its related records.

When an organization becomes inactive or is archived:

- Organization accounts must follow the approved access-restriction policy.
- Employee profiles must retain their historical information.
- Attendance and leave records must remain available according to retention rules.
- Payroll history must be preserved according to applicable requirements.
- Related documents and audit records must be handled under the retention policy.
- Background jobs must stop or adjust processing for that organization as appropriate.

The exact organization closure and retention workflow remains an open design task.

## 14. Data integrity and consistency

The database design must enforce important relationship rules wherever possible.

The design should consider:

- Required references.
- Unique constraints.
- Compound unique indexes.
- Referential validation.
- Allowed lifecycle transitions.
- Deletion restrictions.
- Consistent organization ownership.
- Prevention of orphaned records.

Application-level validation and database-level constraints should complement each other.

Neither should be treated as a replacement for authorization checks.

## 15. Open design decisions

The following details will be finalized in the database design and ERD documents:

1. Exact cardinalities between entities.
2. Required and optional relationships.
3. One-to-one, one-to-many, and many-to-many relationships.
4. Which entities store `organizationId` directly.
5. Which relationships use validated parent-based ownership.
6. Unique identifier and compound index rules.
7. Foreign-reference and deletion behavior.
8. Employee account and employee profile association constraints.
9. Department, designation, and manager relationship rules.
10. Historical relationship preservation strategy.
11. Entity-specific archival and retention policies.
12. Organization closure and data retention behavior.

## 16. Architecture constraints

The implementation must follow these constraints:

- Every entity must have a documented owner and lifecycle.
- Authentication identity and employment identity must remain separate.
- Organization accounts and employee profiles must follow the approved identity model.
- Each employee profile belongs to exactly one organization.
- Organization-owned relationships must preserve tenant isolation.
- References must be validated before use.
- Important historical records must be preserved.
- Deactivation, suspension, archival, and deletion must have distinct meanings.
- Modules must respect entity ownership boundaries.
- Exact database relationships and constraints must be documented in the ERD and database design.

## 17. Approval criteria

This document can be approved when:

- Entity ownership principles are accepted.
- Account and employee identity separation is accepted.
- Organization ownership requirements are accepted.
- Lifecycle distinctions are accepted.
- Historical record preservation requirements are accepted.
- Cross-module reference validation requirements are accepted.
- Detailed cardinalities and constraints are assigned to the database design documents.
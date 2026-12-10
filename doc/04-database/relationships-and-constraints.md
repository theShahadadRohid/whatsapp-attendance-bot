# Database Relationships and Constraints

**Status:** Draft — relationship inventory and constraints require domain modeling  
**Version:** 1.1

## 1. Purpose

This document defines how relationships between database entities must be documented, validated, and maintained.

It provides a central place to record:

- Which entities are connected.
- Which entity owns the relationship.
- Relationship cardinality.
- Whether a relationship is required or optional.
- Organization ownership and tenant scope.
- Referential validation rules.
- Unique constraints.
- Behavior when related records are deactivated, archived, or deleted.
- Historical data preservation requirements.

This document must remain consistent with:

- `identity-model.md`
- `collection-catalogue.md`
- `entity-relationship-principles.md`
- `database-design-standards.md`
- The approved Entity Relationship Diagrams (ERDs).

**Important:** A relationship listed as Proposed is not an approved database design decision. Final cardinalities and constraints must be confirmed during domain modeling. Identity relationship requirements explicitly confirmed by the architecture must be preserved.

---

## 2. Relationship Design Principles

All database relationships must follow these principles.

### 2.1 Explicit Relationships

Relationships must be represented clearly through stable identifiers or another documented database relationship mechanism.

Examples:

- `organizationId`
- `employeeId`
- `departmentId`
- `attendanceId`
- `leaveRequestId`

Avoid relying on names, email addresses, or other changeable values to connect records.

### 2.2 Ownership

Every relationship must identify which module owns the source and target entities.

A module may reference another module's entity, but it must not independently control that entity's lifecycle or business rules.

For example:

- The Organization domain owns Employee Profiles.
- The Employee module provides the employee-facing experience and consumes Employee Profile data.
- The Attendance domain owns attendance records and attendance business rules.

### 2.3 Organization Isolation

Every relationship involving organization-owned records must respect organization boundaries.

For example:

- An employee can only be assigned to a department belonging to the same organization.
- An attendance record must belong to the same organization as its employee.
- A leave request must reference an employee from the same organization.
- A payroll record must not reference an employee from another organization.
- An Organization Account must only be associated with an Employee Profile belonging to the same organization.

The backend must validate these relationships. Matching IDs supplied by the frontend are not proof of authorization or ownership.

### 2.4 Referential Integrity

A record must not reference a non-existent or invalid related record.

Before creating or updating a relationship, the backend must validate:

- The referenced record exists.
- The referenced record is in the correct ownership context.
- The referenced record belongs to the correct organization, when applicable.
- The relationship is permitted by the business rules.
- The referenced record has an appropriate lifecycle status.

### 2.5 Historical Preservation

Deleting or changing a related record must not accidentally destroy important historical information.

For example:

- Terminating an employee must not delete their attendance history.
- Deactivating a department must not erase previous employee department assignments.
- Changing an employee's salary must not rewrite previously finalized payroll records.

Historical preservation requirements must be documented for each relevant relationship.

---

## 3. Relationship Registry

The relationship registry is the central record of database relationships.

Each relationship must have a unique reference ID.

| Field | Description |
|---|---|
| Relationship ID | Unique identifier for the relationship |
| Source entity | Entity that stores or initiates the relationship |
| Target entity | Entity being referenced |
| Source owner | Module responsible for the source |
| Target owner | Module responsible for the target |
| Cardinality | One-to-one, one-to-many, or many-to-many |
| Required | Whether the relationship is mandatory |
| Tenant scope | Platform, Organization, or Shared |
| Validation | Rules for checking the relationship |
| Unique constraints | Required uniqueness rules |
| Lifecycle behavior | What happens when related records change status |
| Historical behavior | Whether previous relationship information must be preserved |
| Status | Proposed, Approved, Rejected, or Deferred |

### 3.1 Confirmed Identity Relationships

The following identity relationships are established by the approved conceptual identity decisions.

| ID | Source entity | Target entity | Cardinality / requirement | Scope | Status |
|---|---|---|---|---|---|
| REL-001 | Organization Account | Organization | Each Organization Account belongs to exactly one organization; an organization may have multiple accounts | Organization | Confirmed requirement |
| REL-002 | Organization Account | Employee Profile | An Organization Account may have zero or one Employee Profile; an employee account must have exactly one | Organization | Confirmed requirement |
| REL-003 | Session | Authenticated Account | Each session belongs to exactly one authenticated account | Context-dependent | Confirmed requirement |

**Important identity constraints:**

- Every Employee Profile belongs to exactly one organization.
- Every Employee Profile is associated with exactly one Organization Account.
- The Organization Account and Employee Profile must belong to the same organization.
- An Organization Account must not be associated with more than one Employee Profile.
- An Employee Profile must not be associated with more than one Organization Account.
- Platform Accounts and Organization Accounts are separate authentication identities.

Platform access is a separate authentication and authorization context. It is not represented here as a relationship to a separate `Platform Access` entity or collection.

### 3.2 Proposed Domain Relationship Inventory

The following inventory identifies additional relationships that need to be evaluated during domain modeling.

These relationships remain Proposed. Their cardinality, required status, and implementation details must be confirmed before approval.

| ID | Source entity | Target entity | Scope | Status |
|---|---|---|---|---|
| REL-004 | Role Assignment | Authenticated Account | Context-dependent | Proposed |
| REL-005 | Role Assignment | Role | Context-dependent | Proposed |
| REL-006 | Organization | Subscription Plan | Platform | Proposed |
| REL-007 | Organization Subscription | Organization | Platform | Proposed |
| REL-008 | Organization Subscription | Subscription Plan | Platform | Proposed |
| REL-009 | Employee Profile | Department | Organization | Proposed |
| REL-010 | Employee Profile | Designation | Organization | Proposed |
| REL-011 | Employee Profile | Work Location | Organization | Proposed |
| REL-012 | Employee Document | Employee Profile | Organization | Proposed |
| REL-013 | Employee History | Employee Profile | Organization | Proposed |
| REL-014 | Attendance Record | Employee Profile | Organization | Proposed |
| REL-015 | Attendance Record | Attendance Policy | Organization | Proposed |
| REL-016 | Attendance Adjustment | Attendance Record | Organization | Proposed |
| REL-017 | Attendance Review Record | Attendance Record | Organization | Proposed |
| REL-018 | Leave Request | Employee Profile | Organization | Proposed |
| REL-019 | Leave Request | Leave Type | Organization | Proposed |
| REL-020 | Leave Request | Leave Policy | Organization | Proposed |
| REL-021 | Leave Balance | Employee Profile | Organization | Proposed |
| REL-022 | Leave Balance | Leave Type | Organization | Proposed |
| REL-023 | Schedule Assignment | Employee Profile | Organization | Proposed |
| REL-024 | Schedule Assignment | Work Schedule | Organization | Proposed |
| REL-025 | Holiday | Organization | Organization | Proposed |
| REL-026 | Payroll Record | Employee Profile | Organization | Proposed |
| REL-027 | Payroll Record | Salary Structure | Organization | Proposed |
| REL-028 | Payslip | Payroll Record | Organization | Proposed |
| REL-029 | Notification | Authenticated Account | Context-dependent | Proposed |
| REL-030 | Invitation | Organization | Organization | Proposed |
| REL-031 | Audit Log | Organization | Context-dependent | Proposed |
| REL-032 | Audit Log | Authenticated Account | Context-dependent | Proposed |
REL-033	Department	Organization	Organization	Proposed
REL-034	Designation	Organization	Organization	Proposed
REL-035	Work Location	Organization	Organization	Proposed
REL-036	Employee Profile	Organization	Organization	Proposed

For relationships involving `Authenticated Account`, the final design must preserve the distinction between Platform Accounts and Organization Accounts.

The registry must be expanded or revised as additional entities and relationships are defined.

Some relationships may eventually be implemented through embedded documents, arrays, snapshots, or other database structures rather than separate collections.

---

## 4. Confirmed Identity Relationship Requirements

The following requirements are already established by the identity architecture and must be respected during database design.

### 4.1 Organization Account and Organization

- Every Organization Account belongs to exactly one organization.
- An Organization Account cannot access or switch to another organization.
- A person working for multiple organizations must have separate Organization Accounts.
- An organization may have multiple Organization Accounts.

**Cardinality requirement:** Each Organization Account has exactly one organization. An organization can have multiple accounts.

The physical representation of this relationship remains open. It may be implemented directly on the account record or through another approved database structure.

### 4.2 Organization Account and Employee Profile

- An Employee Profile belongs to exactly one organization.
- An Employee Profile must be associated with exactly one Organization Account.
- An Organization Account may be associated with zero or one Employee Profile.
- An employee account must have exactly one associated Employee Profile.
- An Organization Account used for administrative purposes without an employee record may have no Employee Profile.
- An HR/admin who is also an employee uses the same Organization Account with additional permissions.

**Same-organization constraint:**

The Organization Account and its associated Employee Profile must belong to the same organization.

Example:

- Account A belongs to Company A.
- Employee Profile A belongs to Company A.
- This association is permitted.

However:

- Account A belongs to Company A.
- Employee Profile B belongs to Company B.
- This association is prohibited.

The backend must enforce this constraint whenever the relationship is created, updated, or accessed.

**Important:** An Employee Profile and an Organization Account are different concepts. They must not be treated as interchangeable.

The physical implementation of this relationship remains open.

### 4.3 Platform Account and Organization Account

- Platform Accounts and Organization Accounts represent separate authentication identities.
- Platform Accounts use the Platform authentication and authorization context.
- Organization Accounts use the Organization authentication and authorization context.
- A Platform Account must not automatically provide Organization access.
- A person who is both a platform administrator and an organization employee uses separate accounts.

This is an identity and access separation requirement, not a requirement for a particular database relationship or separate collection.

### 4.4 Session and Authenticated Account

- A session must belong to exactly one authenticated account.
- Sessions must remain within their respective authentication context.
- A session must not allow an account to switch its organization identity.
- Revoking an account's sessions must prevent those sessions from being used again.

The exact session-to-account storage design remains an implementation decision.

---

## 5. Referential Validation Rules

The backend must validate every relationship before accepting a database operation.

### 5.1 Existence Validation

The referenced record must exist before a relationship is created.

Example:

An employee cannot be assigned to a department that does not exist.

### 5.2 Ownership Validation

The referenced record must belong to the expected owner or module.

Example:

A payroll record must reference a valid Employee Profile.

### 5.3 Tenant Validation

When both records are organization-owned, they must belong to the same organization.

Example:

If an attendance record belongs to Organization A, its employee must also belong to Organization A.

A record belonging to Organization B must never be accepted as a reference.

The same rule applies to the Organization Account-to-Employee Profile relationship.

### 5.4 Status Validation

The backend must consider the status of referenced records.

Examples:

- An inactive department should not be available for new employee assignments.
- A terminated employee should not receive new ordinary attendance records.
- An archived organization should not accept normal organization operations.

Historical records may continue referencing inactive, terminated, or archived entities when required.

### 5.5 Update Validation

Changing a relationship must trigger the same validation as creating one.

The backend must not assume an existing relationship remains valid after a related record changes.

---

## 6. Unique Constraints

Unique constraints must be documented for each entity and relationship.

Examples of constraints that need to be evaluated:

| Entity or relationship | Potential unique constraint |
|---|---|
| Organization | Organization slug or identifier |
| Organization Account | Email within the appropriate organization scope |
| Platform Account | Email within the platform account scope |
| Employee Profile | Employee identifier within an organization |
| Department | Department name or code within an organization, if required |
| Designation | Designation name or code within an organization, if required |
| Attendance | Employee and applicable attendance date or period |
| Leave Balance | Employee and leave type for the relevant period |
| Schedule Assignment | Employee and applicable assignment period |
| Payroll Record | Employee and payroll period, subject to payroll rules |
| Organization Account-to-Employee Profile | Each Organization Account has at most one associated Employee Profile; each Employee Profile has exactly one associated Organization Account |

These are examples for domain modeling, not approved indexes.

The final design must specify:

- Fields included in the constraint.
- Whether the constraint is global or organization-specific.
- Whether archived records remain part of uniqueness checks.
- Whether duplicate values are permitted in certain lifecycle states.
- Whether the constraint is enforced through a database index, application validation, or both.

Database-level unique indexes should be used wherever they can reliably enforce the required rule.

---

## 7. Lifecycle and Relationship Behavior

Relationship behavior must be defined when an entity is deactivated, suspended, terminated, archived, or deleted.

### 7.1 Deactivation

Deactivation generally prevents new operations involving a record without removing its historical relationships.

Example:

An inactive department may remain referenced by historical employee records.

### 7.2 Employee Termination

Employee termination must not automatically delete:

- Attendance records.
- Leave history.
- Payroll records.
- Payslips.
- Employee documents that must be retained.
- Audit history.

The employee's account access and employment status must be handled separately.

The associated Organization Account must lose normal employee access according to the termination workflow.

### 7.3 Organization Archival

Archiving an organization must not automatically delete its historical business records.

The system must prevent ordinary operations against an archived organization while preserving data according to retention requirements.

### 7.4 Deletion

Physical deletion must be restricted to cases where it is permitted by business, privacy, and retention requirements.

Before deleting an entity, the system must evaluate all dependent relationships.

Possible behaviors include:

- Restrict deletion while dependent records exist.
- Soft delete the record.
- Archive the record.
- Preserve a historical snapshot.
- Remove dependent records only when explicitly permitted.

Cascading deletion must never be used without a documented and approved reason.

---

## 8. Historical Snapshot Requirements

Some records must preserve the information that was valid when the record was created or finalized.

Examples:

| Record | Historical information to evaluate |
|---|---|
| Attendance Record | Employee identity, attendance date, applicable policy and recorded times |
| Leave Request | Employee identity, leave type, requested dates and approval history |
| Payroll Record | Employee identity, salary components, deductions and calculation results |
| Payslip | Finalized payroll information presented to the employee |
| Employee History | Previous department, designation, work location or employment status |
| Audit Log | Actor, action, target record and relevant event details |

The final design must identify which values should be stored as references and which must be copied as historical snapshots.

A historical snapshot must not be silently rewritten when the original referenced entity changes.

---

## 9. Database Constraint Categories

Every entity and relationship must be evaluated against the following constraint categories.

| Constraint category | Purpose |
|---|---|
| Required fields | Prevent missing mandatory values |
| Foreign key/reference integrity | Prevent invalid references |
| Unique constraints | Prevent prohibited duplicates |
| Tenant constraints | Prevent cross-organization relationships |
| Status constraints | Prevent invalid lifecycle operations |
| Business constraints | Enforce domain-specific rules |
| Date and time constraints | Prevent invalid date ranges and periods |
| Historical constraints | Protect finalized or historical information |

The implementation may use database indexes, schema validation, service-level business rules, or a combination of these.

---

## 10. ERD Synchronization

The relationship registry and ERDs must always remain consistent.

Rules:

1. Every approved relationship must appear in the relevant ERD.
2. Every relationship shown in an ERD must have a corresponding registry entry. Conceptual relationships may remain Proposed until their cardinality and constraints are reviewed.
3. Cardinality changes must be reflected in both documents.
4. Required or optional relationship changes must be documented.
5. Tenant ownership changes must be reviewed for security impact.
6. Constraint changes must be reflected in the entity's database specification.
7. Rejected or deferred relationships must not be presented as approved architecture.
8. Confirmed identity relationship requirements must not be weakened or contradicted by an ERD.
9. Conceptual relationships must not automatically be interpreted as separate physical collections.

The conceptual ERD may show possible relationships, but it must not be treated as the final physical database design.

---

## 11. Relationship Documentation Template

Use this template when defining an individual relationship.

### Relationship ID: REL-XXX

**Relationship name:** TBD

**Source entity:** TBD

**Target entity:** TBD

**Source owner:** TBD

**Target owner:** TBD

**Tenant scope:** Platform / Organization / Shared / Context-dependent

**Cardinality:** TBD

**Required or optional:** TBD

**Relationship implementation:** TBD

**Reference field(s):** TBD

**Validation rules:**
- TBD

**Unique constraints:**
- TBD

**Lifecycle behavior:**
- TBD

**Historical preservation:**
- TBD

**Related business rules:**
- TBD

**ERD reference:** TBD

**Status:** Proposed

**Decision notes:** TBD

---

## 12. Open Architecture Decisions

The following decisions must be completed during domain modeling:

- Final cardinality for every proposed domain relationship.
- Which relationships are mandatory or optional.
- Physical implementation of the Organization Account-to-Organization relationship.
- Physical implementation of the Organization Account-to-Employee Profile relationship.
- Physical implementation of session-to-account relationships.
- Whether employee department, designation, and work location assignments require historical assignment records.
- How multiple work locations or changing assignments will be represented.
- Attendance record uniqueness and attendance-day rules.
- Leave balance and leave-period relationships.
- Schedule assignment date ranges and conflict rules.
- Payroll period uniqueness and finalized payroll snapshots.
- Role assignment structure and support for multiple roles.
- Notification recipient relationships.
- Audit log actor and target references.
- Deletion, archival, and retention rules.
- Required database indexes and compound unique constraints.

These decisions must be documented before finalizing the physical database schema.

---

## 13. Approval Criteria

This document can be considered ready for approval when:

- All major entities have been identified.
- All required relationships have been documented.
- Confirmed identity relationships are represented correctly.
- Cardinalities and required/optional rules have been reviewed.
- Organization ownership and tenant boundaries are clear.
- Same-organization account and employee profile validation is established.
- Referential validation rules are defined.
- Unique constraints are documented.
- Lifecycle behavior is defined.
- Historical preservation requirements are identified.
- The relationship registry matches the ERDs.
- No unresolved critical relationship conflicts remain.

**Final Status:** Draft — relationship inventory and constraints require domain modeling and review before approval.
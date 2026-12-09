# Collection Catalogue

**Status:** Draft — Initial Inventory

## 1. Purpose

This document provides an inventory of the database collections required by the Workforce SaaS.

It identifies:

- Proposed collection names.
- Logical ownership.
- Tenant ownership.
- Collection purpose.
- Current design status.

This is an initial inventory, not a finalized database schema.

The final collection list will be produced after domain modeling, relationship design, and ERD preparation.

## 2. Collection ownership categories

Every collection must belong to one of these ownership categories.

| Ownership category | Description |
|---|---|
| Platform-owned | Managed centrally by the SaaS platform |
| Organization-owned | Belongs to exactly one organization |
| Shared | Used by multiple organizations as common reference or infrastructure data |

Shared infrastructure does not mean that organization-owned data is accessible across organizations.

The tenant-owned column in the inventory identifies whether records require organization-level isolation. It does not replace the ownership category.

## 3. Identity and access collections

These collections support authentication, account identity, sessions, and authorization.

| Collection | Logical owner | Tenant-owned? | Purpose | Status |
|---|---|---|---|---|
| User accounts | Identity Services | Context-dependent | Authentication identities for platform and organization accounts | Proposed |
| Sessions | Identity Services | Context-dependent | Active and revocable authentication sessions | Proposed |
| Platform roles | Platform | No | Platform-level role definitions | Proposed |
| Platform permissions | Platform | No | Platform-level permission definitions | Proposed |
| Organization roles | Organization / Access Control | Yes | Organization-specific role definitions, if supported | Proposed |
| Organization permissions | Shared Access Control | No | Permission definitions available to organization authorization contexts | Proposed |
| Role assignments | Access Control | Context-dependent | Assign roles to authorized accounts within their respective contexts | Proposed |

### Identity design constraints

- Platform and organization accounts must have separate authentication and authorization contexts.
- Each organization account belongs to exactly one organization.
- An organization account must not switch between organizations.
- An employee account must be associated with its own employee profile.
- An administrative organization account may exist without an employee profile.
- A person working for multiple organizations must use separate organization accounts and employee profiles.
- An employee profile must never be shared across organizations.

### Organization membership decision

A separate `Organization memberships` collection is not currently required by the approved identity model.

Each organization account has a direct relationship with exactly one organization.

Whether a separate collection is needed for another purpose, such as role assignments or account history, will be evaluated during detailed modeling.

### Platform membership decision

Platform access must remain separate from organization access.

The final design will determine whether platform access is represented directly on platform accounts or through a separate access relationship.

A platform membership collection is not currently a required collection.

### Account storage decision

The logical account model is defined, but the physical database structure remains open.

The final design may use:

- One shared account collection with strictly separated account types and authorization contexts.
- Separate platform and organization account collections.

Either approach must preserve the approved identity and authentication boundaries.

## 4. Platform collections

These collections support SaaS platform administration and organization lifecycle management.

| Collection | Logical owner | Tenant-owned? | Purpose | Status |
|---|---|---|---|---|
| Organizations | Platform | No | Organization registration and tenant records | Proposed |
| Subscription plans | Platform | No | Available SaaS plans | Future / Proposed |
| Organization subscriptions | Platform | No | Organization subscription information | Future / Proposed |
| Platform audit logs | Platform | No | Platform administrative activity | Proposed |
| Platform configuration | Platform | No | Global application configuration | Proposed |

Subscription and billing collections will be modeled according to the final SaaS business requirements.

## 5. Organization and employee collections

These collections represent organization structure, employee identities, and employment information.

| Collection | Logical owner | Tenant-owned? | Purpose | Status |
|---|---|---|---|---|
| Employees | Organization / Employee domain | Yes | Employment profiles | Proposed |
| Departments | Organization | Yes | Organization departments | Proposed |
| Designations | Organization | Yes | Job titles and positions | Proposed |
| Work locations | Organization | Yes | Office and work location definitions | Proposed |
| Employee documents | Organization / Employee domain | Yes | Employee-related documents | Proposed |
| Employee history | Organization / Employee domain | Yes | Important employment changes and history | Proposed |

An employee profile belongs to exactly one organization.

The employee collection must remain separate from authentication accounts.

An employee account must be associated with its corresponding employee profile. An administrative-only organization account may exist without an employee profile.

## 6. Attendance collections

These collections support attendance operations and attendance policy management.

| Collection | Logical owner | Tenant-owned? | Purpose | Status |
|---|---|---|---|---|
| Attendance records | Organization / Attendance domain | Yes | Employee attendance history | Existing domain; redesign pending |
| Attendance policies | Organization / Attendance domain | Yes | Attendance rules and configurations | Proposed |
| Attendance adjustments | Organization / Attendance domain | Yes | Corrections to attendance records | Proposed |
| Attendance review records | Organization / Attendance domain | Yes | Review and approval history | Proposed |

The final design must determine whether adjustments and review history require separate collections or can be represented within related records.

Attendance records must preserve historical information even when an employee becomes inactive.

## 7. Leave management collections

These collections support employee leave applications and organization leave administration.

| Collection | Logical owner | Tenant-owned? | Purpose | Status |
|---|---|---|---|---|
| Leave requests | Organization / Leave domain | Yes | Employee leave applications | Proposed |
| Leave types | Organization / Leave domain | Yes | Available leave categories | Proposed |
| Leave policies | Organization / Leave domain | Yes | Leave eligibility and rules | Proposed |
| Leave balances | Organization / Leave domain | Yes | Employee leave balance information | Proposed |
| Leave history | Organization / Leave domain | Yes | Leave-related historical information | Proposed |

The final model must determine how leave balances are calculated, updated, and preserved historically.

## 8. Schedule and holiday collections

These collections support working schedules and organizational calendars.

| Collection | Logical owner | Tenant-owned? | Purpose | Status |
|---|---|---|---|---|
| Work schedules | Organization | Yes | Organization work schedules | Proposed |
| Schedule assignments | Organization | Yes | Employee schedule assignments | Proposed |
| Holidays | Organization | Yes | Organization holidays | Proposed |
| Weekly working days | Organization | Yes | Organization working-day configuration | Proposed |

The final model must define whether working-day configuration belongs directly to organization settings or a separate collection.

## 9. Payroll collections

These collections support payroll configuration, processing, and employee payslips.

| Collection | Logical owner | Tenant-owned? | Purpose | Status |
|---|---|---|---|---|
| Payroll records | Organization / Payroll domain | Yes | Employee payroll history | Proposed |
| Payroll settings | Organization / Payroll domain | Yes | Organization payroll configuration | Proposed |
| Salary structures | Organization / Payroll domain | Yes | Salary components and structures | Proposed |
| Payroll adjustments | Organization / Payroll domain | Yes | Additional or deducted payroll amounts | Proposed |
| Payslips | Organization / Payroll domain | Yes | Employee payroll statements | Proposed |

The final design must determine whether payroll records and payslips are separate collections or whether payslips are generated from payroll records.

Payroll information must remain private and tenant-isolated.

## 10. Shared services collections

These collections support common application services.

| Collection | Logical owner | Tenant-owned? | Purpose | Status |
|---|---|---|---|---|
| Notifications | Shared Services | Context-dependent | Application notifications | Proposed |
| File metadata | Shared Services | Context-dependent | Uploaded file information and ownership | Proposed |
| Audit logs | Shared Services | Context-dependent | Application activity records | Proposed |
| Invitations | Identity Services | Context-dependent | Account activation and invitation workflows | Proposed |
| Password reset records | Identity Services | Context-dependent | Password recovery tokens and workflows | Proposed |

Context-dependent collections must preserve the correct platform or organization ownership and authorization context.

Shared services must not create a shared access path to private organization records.

For example, a shared notification service may process notifications for multiple organizations, but each organization must only access its own notifications.

## 11. Global reference collections

These collections may provide common reference information across organizations.

| Collection | Logical owner | Tenant-owned? | Purpose | Status |
|---|---|---|---|---|
| Countries | Platform / Shared Reference | No | Country definitions | Optional |
| Currencies | Platform / Shared Reference | No | Currency definitions | Optional |
| Time zones | Platform / Shared Reference | No | Time zone definitions | Optional |

The final design must determine which reference data is stored in the database and which can be maintained as application-level constants or configuration.

Organization-specific customization must be considered separately.

## 12. Collection ownership rules

Every collection must have a clearly documented owner.

The logical owner is responsible for:

- Defining the entity's business purpose.
- Defining its lifecycle.
- Defining its relationships.
- Defining its validation rules.
- Defining who can create, read, update, and archive its records.
- Ensuring the collection follows tenant-isolation requirements.

A shared service may provide technical functionality to a module without becoming the owner of that module's business data.

For example, the shared file service may manage uploaded files technically, while the Employee domain remains responsible for the business rules governing employee documents.

## 13. Tenant ownership rules

Every collection must be classified as:

- Platform-owned.
- Organization-owned.
- Shared reference or infrastructure data.

For organization-owned collections:

- Each record must belong to exactly one organization.
- The backend must establish or validate organization ownership.
- Related records must belong to the same organization where required.
- Database operations must enforce tenant scope.
- Files, reports, exports, and background processing must preserve tenant boundaries.

For shared collections, the design must document why data is shared and whether it is read-only or customizable.

Context-dependent collections must define how platform and organization records are distinguished and protected.

## 14. Existing database and migration considerations

Some domains may already exist in the current application.

Existing collections must not automatically be copied into the new architecture without review.

For each existing collection, document:

- Current collection name.
- Current structure.
- Existing relationships.
- Current data quality.
- Required changes.
- Migration or backfill requirements.
- Historical data preservation requirements.

Existing attendance information is particularly important because historical records may need to remain accessible after the redesign.

Migration must preserve valid historical information and establish reliable organization ownership.

## 15. Open design decisions

The following decisions remain open:

1. Final collection list.
2. Final physical collection names.
3. Whether platform and organization accounts share a physical collection.
4. Whether sessions use one collection or separate context-specific collections.
5. Whether role assignments require a separate collection.
6. Whether organization roles are customizable.
7. Whether organization permissions are stored as shared definitions or require additional organization-specific records.
8. Whether organization settings need a dedicated collection.
9. Whether employee history requires a separate collection.
10. Whether attendance adjustments and review records are separate collections.
11. How leave balances and history are maintained.
12. Whether schedules and working-day settings require separate collections.
13. Whether payroll records and payslips are separate.
14. How file metadata and file ownership are represented.
15. How audit records are separated between platform and organization contexts.
16. Which global reference collections are necessary.
17. Which existing collections can be reused, redesigned, merged, or replaced.

## 16. Approval criteria

This catalogue can be approved when:

- Every required domain has been identified.
- Every proposed collection has a logical owner.
- Ownership categories are defined.
- Tenant-owned collections are identified.
- Identity and organization relationships follow the approved identity model.
- Existing collections have been considered for migration.
- Required relationships and constraints are documented separately.
- The initial collection inventory is ready for detailed ERD and database design.

**Important:** This catalogue is an architectural inventory. It does not define final database schemas, indexes, cardinalities, or implementation authorization rules.
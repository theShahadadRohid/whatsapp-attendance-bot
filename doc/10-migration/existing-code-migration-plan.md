# Existing Code Migration Plan

**Status:** Not Started — Planning

## 1. Purpose

This document defines how the existing Lead Bangladesh Workforce SaaS codebase will be evaluated and migrated toward the approved target architecture.

The objective is to improve the existing system without unnecessarily discarding working functionality, business logic, or historical data.

The migration must align the existing backend, frontend, database, and operational processes with the target architecture.

This document defines the migration approach and required planning activities. Actual code changes and data migrations will begin only after the relevant architecture and migration plans are approved.

## 2. Migration Principles

The migration must follow these principles:

1. **Preserve valuable existing functionality:** Working features should be retained where they meet target requirements.
2. **No unnecessary rebuilding:** Do not replace working code merely to make the folder structure look different.
3. **Architecture first:** The target architecture must be sufficiently defined before migration implementation.
4. **Data preservation:** Existing business and historical records must not be lost.
5. **Incremental migration:** Migrate manageable modules and verify each stage.
6. **Controlled changes:** Avoid unrelated changes during migration.
7. **Backward compatibility where practical:** Existing workflows should continue working during transitional stages where required.
8. **Security improvements:** Existing security gaps must be identified and addressed.
9. **Tenant isolation:** Existing data and operations must be aligned with the target multi-tenant architecture.
10. **Traceability:** Every migration decision must be documented.
11. **Recoverability:** Every significant database migration must have a recovery plan.
12. **Verification before retirement:** Existing code must not be removed until replacement functionality is verified.

## 3. Migration Scope

The migration covers the following areas.

### 3.1 Backend

- Application entry points.
- Module structure.
- Database models and schemas.
- Services and business logic.
- Controllers.
- API routes.
- Middleware.
- Authentication.
- Authorization.
- Tenant context handling.
- Validation.
- File uploads and storage.
- Background jobs.
- Scheduled tasks.
- Notifications and email.
- Audit logging.
- Error handling.
- Configuration.
- External integrations.

### 3.2 Frontend

- Application entry points.
- Route definitions.
- Pages.
- Layouts.
- Components.
- API clients.
- Authentication handling.
- Route guards.
- Permission-aware navigation.
- State management.
- Forms and validation.
- File upload interfaces.
- Domain-specific features.
- Shared UI components.
- Design tokens and styles.

### 3.3 Database and Data

- Existing collections.
- Existing fields.
- Existing documents.
- Relationships and references.
- Unique indexes.
- Compound indexes.
- Tenant ownership.
- Historical records.
- Embedded documents.
- File metadata and storage references.
- Existing status values.
- Data consistency and integrity.

### 3.4 Infrastructure

- Hosting configuration.
- Environment variables.
- Deployment processes.
- Database connection configuration.
- File storage configuration.
- Background worker execution.
- Scheduled tasks.
- Logging and monitoring.
- Backups and restoration.

## 4. Migration Preconditions

The migration must not begin until the necessary preparation is complete.

### 4.1 Target Architecture Baseline

The target architecture must be reviewed and sufficiently approved.

Required areas include:

- System context.
- Module catalogue.
- Module boundaries.
- Identity model.
- Authentication.
- Authorization.
- Tenant isolation.
- Database design.
- Relationships and constraints.
- API standards.
- Important workflows.
- Frontend architecture.
- Shared services.
- Security baseline.
- Operations and deployment.

Not every implementation detail must be finalized, but the architecture decisions affecting a migration must be clear.

### 4.2 Existing Codebase Baseline

Before migration:

- Identify the current backend version.
- Identify the current frontend version.
- Record relevant Git branches and commits.
- Identify the current production version.
- Identify existing database environments.
- Identify existing deployment procedures.
- Record known bugs and unfinished features.
- Identify dependencies and external integrations.

### 4.3 Data Protection

Before database changes:

- Identify the production database.
- Confirm backup availability.
- Test restoration where practical.
- Record the current database structure.
- Identify data ownership and tenant-scope gaps.
- Identify destructive migration risks.

### 4.4 Existing Behavior Baseline

Important existing workflows must be documented before they are changed.

Examples:

- Authentication and logout.
- Employee creation.
- Employee profile updates.
- Attendance check-in and check-out.
- Attendance correction.
- Leave submission and approval.
- Schedule assignment.
- Payroll operations.
- File uploads and downloads.
- Notifications.

The purpose is to prevent migration from accidentally removing working behavior.

## 5. Migration Phases

### Phase 1: Freeze and Identify the Target Architecture Baseline

**Purpose:** Establish the architecture against which the existing code will be evaluated.

Activities:

1. Review architecture documents.
2. Resolve decisions that directly affect migration.
3. Record approved architecture decisions.
4. Identify unresolved implementation decisions.
5. Establish the target architecture version.
6. Define the migration scope.

**Deliverables:**

- Approved target architecture baseline.
- Architecture decision records.
- List of unresolved decisions.
- Migration scope.

**Status:** Not Started.

### Phase 2: Inventory Existing Backend

**Purpose:** Understand the existing backend before making structural changes.

Inventory:

- Application entry points.
- Modules.
- Models.
- Services.
- Controllers.
- Routes.
- Middleware.
- Authentication.
- Authorization.
- Validation.
- File handling.
- Background jobs.
- Scheduled tasks.
- External integrations.
- Environment configuration.
- Tests and build scripts.

For each item, record:

- Existing path.
- Responsibility.
- Dependencies.
- Related database entities.
- Related APIs.
- Current usage.
- Known problems.
- Security concerns.

**Deliverables:**

- Backend inventory.
- Dependency overview.
- Existing backend responsibility map.

**Status:** Not Started.

### Phase 3: Inventory Existing Frontend

**Purpose:** Understand the existing frontend architecture and user experience.

Inventory:

- Application entry points.
- Routes.
- Pages.
- Layouts.
- Components.
- API clients.
- Authentication handling.
- Route guards.
- State management.
- Forms and validation.
- File upload interfaces.
- Shared components.
- Domain-specific components.
- Styles and design tokens.

For each item, record:

- Existing path.
- Responsibility.
- Related backend APIs.
- Related user roles or permissions.
- Current usage.
- Dependencies.
- Known problems.
- Security concerns.

**Deliverables:**

- Frontend inventory.
- Route and page map.
- Component and dependency overview.

**Status:** Not Started.

### Phase 4: Map Existing Features to Target Modules

**Purpose:** Establish where each existing capability belongs in the target architecture.

Every existing feature must be mapped to an appropriate target owner.

Examples:

| Existing capability | Target ownership |
|---|---|
| Login | Shared Identity Services |
| Permission checking | Shared Authorization Services |
| Organization context | Shared Tenant Infrastructure |
| Employee administration | Organization |
| Employee self-service | Employee |
| Attendance business rules | Organization |
| Employee attendance interface | Employee |
| Leave policies and approvals | Organization |
| Employee leave applications | Employee |
| Payroll management | Organization |
| Employee payslip access | Employee |
| Platform organization management | Platform |
| Email delivery | Shared Communication Services |
| File storage | Shared File Infrastructure |
| Audit records | Shared Audit Services |

This mapping must follow the approved module boundaries.

**Deliverables:**

- Backend responsibility mapping.
- Frontend feature mapping.
- Target module ownership mapping.

**Status:** Not Started.

### Phase 5: Classify Existing Code

Every relevant existing item must receive one migration decision.

#### Reuse

Keep existing code with minimal or no modification because it already satisfies target requirements.

#### Refactor

Improve existing code while retaining its main responsibility and useful implementation.

#### Relocate

Move existing code into a more appropriate target module without unnecessarily changing its behavior.

#### Replace

Implement a new solution because the existing implementation cannot reasonably satisfy target requirements.

#### Retire

Remove obsolete functionality after confirming that it is no longer required.

A decision must be supported by a reason.

**Deliverables:**

- Backend migration decisions.
- Frontend migration decisions.
- Replacement and retirement list.
- Identified refactoring scope.

**Status:** Not Started.

### Phase 6: Database and Data Mapping

**Purpose:** Map existing database structures to the target data model.

Activities:

1. Inventory existing collections.
2. Inventory existing fields and data types.
3. Identify references and embedded documents.
4. Identify unique and compound indexes.
5. Map existing collections to target entities.
6. Map existing fields to target fields.
7. Identify missing required fields.
8. Identify invalid or inconsistent records.
9. Identify duplicate values.
10. Identify missing organization ownership.
11. Identify cross-organization references.
12. Identify historical records that require preservation.

### 6.1 Tenant Data Assessment

Every organization-owned record must be evaluated for tenant ownership.

Questions:

- Does the record have an organization relationship?
- Can its organization be determined reliably?
- Are related records within the same organization?
- Are queries consistently organization-scoped?
- Are unique constraints appropriate for tenant scope?
- Can historical records be assigned to the correct organization?

Records whose organization ownership cannot be established must not be assigned arbitrarily.

They must be investigated and handled through an approved data-reconciliation process.

### 6.2 Data Backfill

A backfill may be necessary when existing records lack fields required by the target architecture.

Examples:

- Adding organization ownership.
- Adding new references.
- Normalizing status values.
- Updating relationships.
- Populating required metadata.

Each backfill must define:

- Source records.
- Target fields.
- Transformation rules.
- Validation rules.
- Duplicate handling.
- Failure handling.
- Verification queries.
- Recovery strategy.

### 6.3 Unique Index Risks

Before creating new unique indexes, identify:

- Existing duplicate values.
- Global versus organization-scoped uniqueness.
- Missing values.
- Null values.
- Case-sensitivity differences.
- Existing records that violate the intended constraint.

Do not create a production unique index until its impact on existing records is understood.

**Deliverables:**

- Collection mapping.
- Field mapping.
- Relationship mapping.
- Data-quality assessment.
- Backfill plan.
- Index migration plan.

**Status:** Not Started.

### Phase 7: Security and Tenant-Isolation Gap Assessment

**Purpose:** Identify existing security behavior that does not meet the target architecture.

Review:

- Authentication context separation.
- Session handling.
- Password and token protection.
- Server-side authorization.
- Role and permission checks.
- Organization context resolution.
- Tenant-scoped database queries.
- Cross-organization reference validation.
- File access control.
- Background job authorization.
- Input validation.
- Rate limiting.
- Audit logging.
- Secret management.

Every identified gap must include:

- Description.
- Affected module.
- Risk.
- Required correction.
- Dependencies.
- Migration priority.

Security-critical gaps must be addressed before exposing affected operations in production.

**Deliverables:**

- Security gap register.
- Tenant-isolation gap register.
- Required security migration tasks.

**Status:** Not Started.

### Phase 8: Migration Implementation Planning

**Purpose:** Prepare implementation work before making changes.

For each migration task, define:

- Task identifier.
- Target module.
- Existing implementation.
- Target implementation.
- Required dependencies.
- Files or database entities affected.
- Expected behavior.
- Data migration requirements.
- Security requirements.
- Verification procedure.
- Rollback or recovery approach.

Tasks should be organized into manageable migration units.

Avoid combining unrelated backend, frontend, and database changes into one unnecessarily large migration.

**Deliverables:**

- Migration task list.
- Dependency order.
- Implementation sequence.
- Verification checklist.
- Recovery plans.

**Status:** Not Started.

### Phase 9: Incremental Migration and Verification

**Purpose:** Implement the target architecture in controlled stages.

Migration rules:

- Work module by module.
- Preserve existing functionality unless a change is approved.
- Follow approved module ownership.
- Avoid introducing unrelated features.
- Keep frontend and backend contracts consistent.
- Validate tenant isolation.
- Validate permissions.
- Verify historical data.
- Run required build and type checks.
- Record migration progress.

A module must not be considered migrated merely because its code has been moved into a new directory.

Its responsibilities, behavior, data ownership, security, and integration must also satisfy the target requirements.

**Deliverables:**

- Migrated modules.
- Verified APIs.
- Verified frontend functionality.
- Validated data.
- Updated documentation.

**Status:** Not Started.

### Phase 10: Retire Obsolete Code

**Purpose:** Remove old implementations only after successful migration.

Before retirement:

- Confirm the replacement is operational.
- Confirm required workflows work.
- Confirm data has been migrated or preserved.
- Confirm no active code depends on the old implementation.
- Confirm scheduled jobs and integrations have been updated.
- Confirm recovery requirements are satisfied.
- Record the removal decision.

Retired code should be removed through controlled source-control changes.

Do not delete historical business data merely because the associated implementation is obsolete.

**Deliverables:**

- Retired-code inventory.
- Verified dependency removal.
- Updated architecture and migration documentation.

**Status:** Not Started.

## 6. Required Mapping Formats

### 6.1 Code Mapping

Every relevant existing backend and frontend item must be documented.

| Existing path/model/API | Existing responsibility | Target module | Decision | Data migration | Risks |
|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD | TBD | TBD |

Allowed decisions:

- Reuse.
- Refactor.
- Relocate.
- Replace.
- Retire.

### 6.2 Database Collection Mapping

| Existing collection | Existing purpose | Target entity/collection | Ownership | Data changes | Risks |
|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD | TBD | TBD |

### 6.3 Field Mapping

| Existing collection.field | Existing type | Target entity.field | Target type | Transformation | Required |
|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD | TBD | TBD |

### 6.4 API Mapping

| Existing method and endpoint | Existing purpose | Target API | Target owner | Decision | Compatibility impact |
|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD | TBD | TBD |

### 6.5 Frontend Route Mapping

| Existing route | Existing page | Target experience | Target route | Decision | Dependencies |
|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD | TBD | TBD |

### 6.6 Migration Risk Register

| ID | Risk | Affected area | Impact | Mitigation | Status |
|---|---|---|---|---|---|
| MIG-R001 | Existing data has no reliable organization ownership | Database | Cross-tenant data exposure or incorrect ownership | Investigate and reconcile before backfill | Open |
| MIG-R002 | Duplicate values prevent new unique indexes | Database | Migration failure | Analyze and resolve duplicates first | Open |
| MIG-R003 | Existing APIs depend on old response formats | Backend and frontend | Broken workflows | Document contracts and migrate in a controlled sequence | Open |
| MIG-R004 | Existing authentication differs from target identity model | Identity | Account access or session problems | Plan identity migration and session handling | Open |
| MIG-R005 | Existing files lack reliable ownership metadata | File storage | Unauthorized file access | Audit file references and establish ownership | Open |
| MIG-R006 | Background jobs depend on old business logic | Background processing | Duplicate or incorrect operations | Inventory jobs and verify replacement behavior | Open |
| MIG-R007 | Destructive migration cannot be safely reversed | Database | Data loss | Back up and define restoration or forward-recovery procedure | Open |
| MIG-R008 | Old and new application versions use incompatible data structures | Deployment | Production failures | Use backward-compatible transition stages where practical | Open |

## 7. Database Migration Safety

Database migrations require special protection because they may permanently change production data.

### 7.1 Before Migration

- Review the migration.
- Identify affected records.
- Verify the backup.
- Test the migration on a non-production copy.
- Identify unique-index conflicts.
- Validate expected data transformations.
- Define failure handling.
- Define rollback or restoration procedures.

### 7.2 During Migration

- Record migration execution.
- Avoid uncontrolled concurrent changes.
- Monitor execution.
- Validate affected records.
- Stop safely when unexpected conditions occur.

### 7.3 After Migration

- Verify record counts where relevant.
- Verify relationships.
- Verify indexes.
- Verify tenant ownership.
- Verify application compatibility.
- Verify critical workflows.
- Record completion.

### 7.4 Rollback and Recovery

Not every data migration can be reversed automatically.

For irreversible transformations, recovery may require restoring a backup or applying a corrective forward migration.

The recovery plan must be approved before executing a destructive production migration.

## 8. Migration and Deployment Compatibility

During migration, the system may temporarily contain old and new implementations.

The transition must avoid incompatible application and database versions.

Where practical:

- Introduce new fields before depending on them.
- Maintain compatibility during gradual frontend and backend changes.
- Avoid removing old fields before confirming they are unused.
- Coordinate worker changes with API and database changes.
- Use controlled feature activation where appropriate.
- Remove transitional code after successful verification.

If the migration cannot support simultaneous old and new versions, the required downtime and deployment sequence must be explicitly planned.

## 9. Migration Verification Requirements

Each migrated feature must be verified against its expected behavior.

### 9.1 Functional Verification

Confirm:

- Existing required functionality still works.
- New behavior matches approved requirements.
- API contracts are correct.
- Frontend pages and workflows work.
- Errors are handled appropriately.
- Related modules remain compatible.

### 9.2 Security Verification

Confirm:

- Authentication works in the correct context.
- Authorization is enforced by the backend.
- Tenant isolation is maintained.
- Cross-organization access is rejected.
- File access is authorized.
- Sensitive operations are audited.

### 9.3 Data Verification

Confirm:

- Existing records are preserved.
- Required fields are populated.
- References are valid.
- Duplicate records are handled.
- Unique indexes are correct.
- Historical data remains accessible to authorized users.
- Organization ownership is accurate.

### 9.4 Technical Verification

Confirm:

- Type checks pass.
- Required builds succeed.
- Database migrations complete.
- Background workers operate correctly.
- Deployment health checks pass.
- Monitoring and logging work.

Testing requirements must follow the approved development and security standards.

## 10. Migration Progress Tracking

Every migration phase and task must have a recorded status.

Proposed statuses:

| Status | Meaning |
|---|---|
| Not Started | Work has not begun |
| Inventory in Progress | Existing implementation is being documented |
| Under Review | Mapping or migration decision is being reviewed |
| Approved | Migration approach has been approved |
| In Progress | Migration implementation is underway |
| Blocked | Work cannot continue due to an unresolved dependency or issue |
| Verification | Implementation or data migration is being validated |
| Completed | Migration and required verification are complete |
| Retired | Old implementation has been safely removed |

A task must not be marked Completed before its required verification has passed.

## 11. Migration Execution Order

The migration must follow the approved development sequence:

1. Employee.
2. Organization.
3. Platform.

However, this does not mean shared infrastructure or identity dependencies can be ignored.

Before migrating a feature, its required foundations must be ready.

Examples:

- Employee functionality depends on Organization Authentication and the linked Employee Profile.
- Employee attendance depends on trusted tenant context and Organization-owned attendance rules.
- Organization administration depends on the shared identity and authorization foundations.
- Platform management depends on separate Platform Authentication and Platform authorization.

The exact task order must be determined by the migration dependency map.

## 12. Migration Restrictions

The following restrictions apply:

- Do not begin large-scale refactoring before the target architecture is sufficiently approved.
- Do not assume existing code must be replaced.
- Do not delete working functionality without an approved reason.
- Do not migrate production data without verified backups and recovery plans.
- Do not create unique indexes without checking existing data.
- Do not assign missing organization ownership based on guesses.
- Do not expose incomplete modules as production-ready.
- Do not bypass tenant isolation to maintain old behavior.
- Do not remove old code before confirming replacement behavior.
- Do not change unrelated functionality during a migration task unless required and approved.

## 13. Open Migration Decisions

| ID | Decision | Status |
|---|---|---|
| MIG-DEC-001 | Final target architecture baseline | Pending approval |
| MIG-DEC-002 | Existing backend inventory | Not Started |
| MIG-DEC-003 | Existing frontend inventory | Not Started |
| MIG-DEC-004 | Existing database inventory | Not Started |
| MIG-DEC-005 | Production data migration strategy | Open |
| MIG-DEC-006 | Transitional compatibility requirements | Open |
| MIG-DEC-007 | Migration deployment strategy | Open |
| MIG-DEC-008 | Required downtime, if any | Open |
| MIG-DEC-009 | Data backup and restoration procedure | Open |
| MIG-DEC-010 | Final migration verification requirements | Open |

## 14. Related Architecture Documents

This document must remain consistent with:

- `00-foundation/architecture-charter.md`
- `01-system-architecture/system-context.md`
- `01-system-architecture/module-catalogue.md`
- `01-system-architecture/module-boundaries-and-dependencies.md`
- `02-identity-and-access/identity-model.md`
- `02-identity-and-access/authentication.md`
- `02-identity-and-access/authorization-model.md`
- `03-multi-tenancy/tenant-isolation.md`
- `04-database/database-design-standards.md`
- `04-database/collection-catalogue.md`
- `04-database/relationships-and-constraints.md`
- `05-api/api-standards.md`
- `05-api/api-catalogue.md`
- `06-workflows/workflow-catalogue.md`
- `07-frontend/frontend-architecture.md`
- `08-platform-services/shared-services-catalogue.md`
- `09-security-and-operations/security-baseline.md`
- `09-security-and-operations/operations-and-deployment.md`
- `10-migration/implementation-roadmap.md`

## 15. Approval Criteria

This document may be approved when:

- Migration principles and scope are clear.
- Target architecture dependencies are understood.
- Backend and frontend inventory requirements are established.
- Existing functionality can be mapped to target module ownership.
- Reuse, refactor, relocate, replace, and retire decisions are documented.
- Database and field mapping requirements are defined.
- Tenant-isolation gaps and data-quality risks are identified.
- Migration safety and recovery requirements are established.
- Incremental implementation and verification procedures are documented.
- Obsolete code removal has clear conditions.

**Final Status:** Not Started — Planning
# Lead Bangladesh Workforce SaaS — Architecture Documentation

**Version:** 1.0 (initial architecture baseline)  
**Status:** Architecture design in progress  
**Purpose:** Define the new target architecture independently, then map and migrate the existing backend and frontend.

## How to use this documentation

1. Treat approved architecture decisions as the source of truth.
2. Mark unresolved decisions explicitly; do not silently assume answers.
3. Update affected documents when a decision changes.
4. Do not implement a module until its responsibilities, data ownership, permissions, APIs, and workflows are sufficiently specified.
5. Existing code is a migration source, not a constraint on the target architecture.

## Document status

- `00-foundation/`: approved principles and project direction.
- `01-system-architecture/`: system boundaries, layers, and module ownership.
- `02-identity-and-access/`: accounts, authentication, memberships, roles, and permissions.
- `03-multi-tenancy/`: tenant isolation and relationship rules.
- `04-database/`: collection catalogue, schemas, relationships, indexes, and ERDs.
- `05-api/`: API standards and endpoint contracts.
- `06-workflows/`: business workflows and state transitions.
- `07-frontend/`: applications, routing, state, and UI boundaries.
- `08-platform-services/`: files, notifications, audit, jobs, and configuration.
- `09-security-and-operations/`: security, observability, backup, and deployment.
- `10-migration/`: old-to-new mapping and migration execution.
- `11-decisions/`: architecture decision records (ADRs).

## Status labels

- **Approved:** explicitly agreed.
- **Proposed:** recommended, awaiting confirmation.
- **Open:** requires a decision.
- **Draft:** documented but not reviewed.
- **Superseded:** replaced by a newer decision.

## Product implementation order

1. Employee experience
2. Organization administration
3. Platform administration

This implementation order does not change architectural ownership. For example, employee creation and onboarding are organization-owned capabilities even though the Employee experience is implemented first.

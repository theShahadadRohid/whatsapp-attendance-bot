# ADR-0001: Establish a New Target Architecture

**Status:** Approved

**Decision:** Design a new target architecture independently of the existing implementation, then adapt and migrate the existing backend and frontend code to it.

**Date:** 2026-12-09

## Context

Lead Bangladesh Workforce SaaS already has an existing backend, frontend, and database implementation.

However, the current implementation should not constrain the long-term architecture or determine how the target system must be structured.

The project requires a clearly defined architecture covering system boundaries, module ownership, identity, authentication, authorization, multi-tenancy, database relationships, APIs, workflows, frontend structure, security, and operations.

At the same time, the existing implementation may contain valuable business logic, working features, and historical data.

Discarding everything and rebuilding without evaluation could introduce unnecessary development work, functional regressions, and data migration risks.

A clear decision is therefore required to establish whether the existing implementation or a separately designed target architecture should guide future development.

## Decision

The project will establish a new target architecture independently of the existing implementation.

The target architecture will become the source of truth for future development.

After the target architecture is sufficiently defined and approved:

1. Inventory the existing backend, frontend, database, and infrastructure.
2. Map existing functionality to the target architecture.
3. Evaluate existing code and classify it as:
   - Reuse.
   - Refactor.
   - Relocate.
   - Replace.
   - Retire.
4. Identify required database and API migrations.
5. Implement the target architecture incrementally.
6. Verify functionality, security, tenant isolation, and data integrity.
7. Retire obsolete implementations only after successful verification.

The target architecture must cover the entire platform, even though product implementation will happen in stages.

## Alternatives Considered

### Alternative 1: Continue with the existing architecture

Continue extending the current backend and frontend structure.

**Reason not selected:**

The current implementation may contain architectural limitations and should not determine the long-term design.

### Alternative 2: Rebuild everything from scratch

Discard the existing implementation and develop a completely new system.

**Reason not selected:**

This could unnecessarily discard working business logic, valuable functionality, and historical data. It could also increase migration effort and introduce avoidable regressions.

### Alternative 3: Design a new target architecture, then migrate selectively

Define the desired architecture independently, evaluate the existing implementation, and selectively reuse, refactor, relocate, replace, or retire existing components.

**Reason selected:**

This provides architectural independence while preserving valuable existing functionality and data wherever appropriate.

## Consequences

### Positive Consequences

- The target architecture becomes the source of truth.
- Existing implementation limitations do not dictate future design.
- Existing functionality can be evaluated objectively.
- Valuable business logic and historical data can be preserved.
- Migration decisions become documented and traceable.
- Development can follow consistent module ownership and boundaries.
- Architectural improvements can be introduced incrementally.

### Responsibilities and Constraints

- Existing code must be inventoried before migration decisions are finalized.
- Database and API changes require migration planning.
- Data preservation and tenant isolation must be verified.
- Existing functionality must not be removed without an approved reason.
- Implementation must not begin before the relevant architecture is sufficiently specified.
- Significant architectural changes must be documented through ADRs.

### Product Implementation Order

The agreed implementation sequence is:

1. Employee experience.
2. Organization administration.
3. Platform administration.

This order controls development priority, not architectural ownership.

For example, employee creation and onboarding remain Organization-owned capabilities even though the Employee experience is implemented first.

## Affected Documents

- `README.md`
- `00-foundation/architecture-charter.md`
- `01-system-architecture/system-context.md`
- `01-system-architecture/module-catalogue.md`
- `01-system-architecture/module-boundaries-and-dependencies.md`
- `02-identity-and-access/identity-model.md`
- `03-multi-tenancy/tenant-isolation.md`
- `04-database/`
- `05-api/`
- `06-workflows/`
- `07-frontend/frontend-architecture.md`
- `09-security-and-operations/`
- `10-migration/existing-code-migration-plan.md`
- `10-migration/implementation-roadmap.md`

## Decision Review

This decision remains effective unless a future ADR explicitly supersedes it.

Any proposed change must explain:

- Why the existing decision is no longer suitable.
- What alternatives were considered.
- Which architecture documents are affected.
- What migration or implementation consequences will result.

**Final Status:** Approved
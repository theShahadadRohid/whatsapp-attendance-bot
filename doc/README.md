# Lead Bangladesh Workforce SaaS — Architecture Documentation

**Version:** 1.0 — Initial Architecture Baseline

**Status:** Architecture Design in Progress

**Purpose:** Define a new target architecture independently of the existing implementation, then map and migrate the existing backend and frontend toward it.

## 1. Project Direction

Lead Bangladesh Workforce SaaS is being designed as a multi-tenant workforce management platform.

The architecture will cover three major product areas:

1. Employee experience.
2. Organization administration.
3. Platform administration.

The target architecture must define the complete system before implementation begins.

Product implementation will follow the agreed order:

**Employee → Organization → Platform**

This implementation order does not change architectural ownership.

For example, employee creation and onboarding are Organization-owned capabilities even though the Employee experience is implemented first.

## 2. Architecture Decision Authority

Approved Architecture Decision Records (ADRs) are the source of truth for significant architectural decisions.

The current approved decision is:

- **ADR-0001:** Establish a New Target Architecture.

Its decision establishes that the target architecture will be designed independently of the existing implementation.

Existing backend and frontend code will be evaluated afterward and classified for:

- Reuse.
- Refactor.
- Relocate.
- Replace.
- Retire.

Existing code is a migration source, not a constraint on the target architecture.

## 3. How to Use This Documentation

1. Treat approved architecture decisions as the source of truth.
2. Mark unresolved decisions explicitly; do not silently assume answers.
3. Update affected documents when an approved decision changes.
4. Do not implement a module until its responsibilities, data ownership, permissions, APIs, and workflows are sufficiently specified.
5. Keep architectural ownership independent of product implementation order.
6. Evaluate existing functionality before deciding to replace or remove it.
7. Preserve useful business logic and historical data wherever appropriate.
8. Follow tenant isolation and backend authorization requirements throughout implementation.
9. Keep related documents consistent.
10. Record significant architectural decisions through ADRs.

## 4. Documentation Structure

| Folder | Responsibility |
|---|---|
| `00-foundation/` | Architecture charter, principles, and glossary |
| `01-system-architecture/` | System boundaries, layers, modules, and ownership |
| `02-identity-and-access/` | Accounts, authentication, authorization, roles, and permissions |
| `03-multi-tenancy/` | Tenant isolation and entity ownership rules |
| `04-database/` | Collection catalogue, schemas, relationships, indexes, and ERDs |
| `05-api/` | API standards and endpoint contracts |
| `06-workflows/` | Business workflows, state transitions, and operational rules |
| `07-frontend/` | Frontend applications, routing, state, and UI boundaries |
| `08-platform-services/` | Shared services such as files, notifications, audit, and jobs |
| `09-security-and-operations/` | Security, observability, backups, and deployment |
| `10-migration/` | Existing-code mapping and migration execution |
| `11-decisions/` | Architecture Decision Records (ADRs) |

## 5. Document Status Labels

Use the following statuses consistently:

| Status | Meaning |
|---|---|
| Approved | Explicitly reviewed and accepted |
| Proposed | Recommended but awaiting approval |
| Open | Requires a decision |
| Draft | Documented but not yet reviewed |
| Not Started | Work has not begun |
| In Progress | Work is currently underway |
| Superseded | Replaced by a newer document or decision |

A folder does not automatically inherit an Approved status because one of its documents is approved.

Each document must maintain its own status.

## 6. Architecture Completion Requirements

Before major implementation begins, the architecture must sufficiently define and approve:

- System context and module boundaries.
- Identity and account model.
- Authentication and session management.
- Authorization and permission matrix.
- Tenant isolation.
- Database entities and relationships.
- Database schemas and ERDs.
- API contracts.
- Major business workflows.
- Frontend architecture.
- Shared services.
- Security requirements.
- Operations and deployment.
- Existing-code migration mapping.

Implementation-specific decisions may remain open when they do not prevent the first implementation stage.

## 7. Product Implementation Order

The agreed implementation sequence is:

### Phase 1 — Employee Experience

Build and verify the employee-facing experience and its required foundations.

### Phase 2 — Organization Administration

Build organization-level workforce management, employee administration, policies, approvals, and operational capabilities.

### Phase 3 — Platform Administration

Build platform-level organization management, subscriptions, platform users, configuration, and support capabilities.

Shared foundations may be implemented when required by the first feature, but must conform to the approved target architecture.

## 8. Important Architectural Rules

### Identity Separation

Each organization requires a separate login account.

A person working for multiple organizations must use separate organization accounts and separate employee profiles.

Platform accounts remain separate from organization accounts.

### Tenant Isolation

Every organization-owned record must have enforceable organization ownership.

The backend must derive and enforce organization context from authenticated access rather than trusting client-supplied organization identifiers.

### Module Ownership

Each business capability must have a clearly defined owner.

The Employee experience may use Organization-owned business capabilities, but must not independently redefine their policies or authoritative business rules.

### Backend Authority

The backend is authoritative for:

- Authentication.
- Authorization.
- Tenant isolation.
- Business rules.
- Data validation.
- Resource ownership.

Frontend route guards and permission-based UI are for user experience and do not replace backend enforcement.

### Data Preservation

Existing business and historical records must be evaluated and preserved where required.

Data migration must be planned, validated, and recoverable.

## 9. Current Project Status

**Overall status:** Architecture Design in Progress

The architecture documentation is being reviewed and refined before implementation.

A document marked Draft, Proposed, or Open must not be treated as an approved implementation specification.

## 10. Next Steps

1. Complete review of all architecture documents.
2. Resolve important cross-document inconsistencies.
3. Approve foundational architecture decisions.
4. Complete database entities, relationships, and ERDs.
5. Complete important API contracts and workflows.
6. Finalize existing-code migration mapping.
7. Approve the implementation roadmap.
8. Begin shared foundations required by the Employee phase.
9. Implement the Employee experience.
10. Continue with Organization and Platform phases.

**Architecture rule:** Design the complete target system first. Implement it incrementally. Preserve valuable existing functionality and data.
# Multi-Tenancy and Tenant Isolation

**Status:** Draft

## Core rule

Every organization-owned record must have an explicit and enforceable organization ownership relationship, directly or through a rigorously validated parent relationship.

## Required controls

- Derive or validate organization context on the server.
- Never trust a client-supplied organizationId as proof of access.
- Scope database reads, updates, and deletes by authorized organization context.
- Validate referenced records belong to the same organization.
- Prevent cross-tenant access through IDs, search, exports, files, and background jobs.
- Include tenant context in audit events and asynchronous work.
- Test cross-tenant access denial.

## Open decisions

Choose the exact tenant resolution strategy, repository/service enforcement pattern, and whether any global shared catalogue data is required.

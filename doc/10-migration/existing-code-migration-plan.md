# Existing Code Migration Plan

**Status:** Not started

## Migration approach

1. Freeze and identify the target architecture baseline.
2. Inventory existing backend modules, models, services, controllers, routes, middleware, and jobs.
3. Inventory frontend routes, pages, components, API clients, state, and guards.
4. Map each existing feature to its target module and owner.
5. Classify each item: reuse, refactor, relocate, replace, or retire.
6. Map existing database fields and records to target entities.
7. Identify data backfills, unique-index risks, and tenant-scope gaps.
8. Implement migrations with backup, validation, and rollback plans.
9. Migrate incrementally and verify behavior.
10. Remove obsolete code only after successful verification.

## Required mapping format

| Existing path/model/API | Existing responsibility | Target module | Decision | Data migration | Risks |
|---|---|---|---|---|---|
| TBD | TBD | TBD | TBD | TBD | TBD |

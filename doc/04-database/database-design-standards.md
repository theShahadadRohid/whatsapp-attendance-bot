# Database Design Standards

**Status:** Draft

For every collection, document:
- Purpose and owning module
- Fields, types, required/optional status, defaults
- References and cardinality
- Organization ownership and tenant enforcement
- Unique and compound indexes
- Validation constraints
- Lifecycle and status transitions
- Soft-delete/archive behavior
- Retention and privacy considerations
- Migration/backfill requirements

Use consistent timestamps and identifier conventions. Avoid duplicating authoritative data across collections unless the denormalization strategy and consistency rules are documented.

# ADR-0001: Establish a New Target Architecture

**Status:** Approved  
**Decision:** Design a new architecture independently of the existing implementation, then adapt and migrate existing backend and frontend code to it.

## Context

The current implementation should not constrain the long-term architecture. However, existing working business logic and data may be valuable and should not be discarded without evaluation.

## Consequences

- The target architecture becomes the source of truth.
- Existing code is classified for reuse, refactoring, relocation, replacement, or retirement.
- Database and API changes require migration planning.
- Product implementation order is Employee, Organization, then Platform.
- Architecture ownership remains independent of implementation order.

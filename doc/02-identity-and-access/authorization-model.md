# Authorization Model

**Status:** Draft

## Separate authorization contexts

- Platform context: platform-level users and platform permissions.
- Organization context: a selected organization membership and its permissions.
- Employee self-service: access to the authenticated employee's own permitted records.

## Design requirements

- Define permission identifiers consistently.
- Define roles as permission bundles, not as trusted frontend labels.
- Support role assignment and, if approved, custom permissions.
- Evaluate permissions on the backend for every protected action.
- Validate resource ownership and organization scope independently of role checks.
- Record sensitive administrative actions in audit logs.

The final RBAC model, role hierarchy, delegation rules, and permission matrix are open design tasks.

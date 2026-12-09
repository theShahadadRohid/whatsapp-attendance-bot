# Identity Model

**Status:** Draft — cardinalities require approval

## Concepts

- User account: authentication identity, credentials, verification, and account status.
- Employee profile: employment-specific identity and profile data.
- Organization membership: relationship between a user and an organization, including organization-scoped access.
- Platform membership: relationship between a user and the SaaS platform's administrative scope.
- Session: authenticated session or refresh-token family.

## Known product constraint

One employee profile represents one person and must not be shared across multiple organizations.

## Open decisions

- Can one user account hold multiple organization memberships when one of them is an employee profile?
- Can one person have both a platform membership and an employee profile?
- Is an employee account always created from an organization onboarding workflow?
- How are account suspension and employment termination coordinated?
- What is the exact cardinality between user account, employee profile, and organization membership?

Do not finalize schemas until these questions are resolved.

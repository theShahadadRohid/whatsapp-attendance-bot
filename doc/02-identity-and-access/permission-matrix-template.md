# Permission Matrix

**Status:** Template — Not Approved for Implementation

## 1. Purpose

This document provides a structured way to define which roles can perform which actions within the Workforce SaaS.

It will become the reference for the approved role and permission design.

**Important:** This matrix is currently a template. `TBD` values must not be treated as granted or denied permissions. No implementation authorization rules should be derived from this document until the matrix is reviewed and approved.

## 2. Authorization principles

The permission matrix must follow these principles:

1. Platform permissions and organization permissions must remain separate.
2. Organization permissions apply only within the account's own organization.
3. Employee self-service permissions apply to the authenticated employee's own permitted records.
4. Roles are collections of permissions.
5. Backend authorization is mandatory for every protected action.
6. Resource ownership and organization scope must be checked independently of role permissions.
7. A platform role must not automatically grant organization permissions.
8. An employee with an additional organization role receives the permissions of that role within their organization.

## 3. Permission matrix template

| Context | Resource | Action | Permission ID | Platform role | Organization role | Employee self-service | Scope | Conditions / Notes |
|---|---|---|---|---|---|---|---|---|
| Platform | Organization | Create | TBD | TBD | No | No | Platform | Platform organization creation |
| Organization | Employee | Create | TBD | No (support exception TBD) | TBD | No | Organization | Employee onboarding |
| Organization | Employee profile | View own | TBD | No | TBD | Yes | Own employee | Access to permitted personal profile information |
| Organization | Attendance | Check in/out | TBD | No | Policy/admin exceptions TBD | Yes | Own employee | Must follow attendance policy |
| Organization | Leave request | Submit | TBD | No | No | Yes | Own employee | Employee submits their own request |
| Organization | Leave request | Approve | TBD | No | TBD | No | Organization | Approval authority must be defined |

## 4. Permission values

The final matrix should use consistent values:

| Value | Meaning |
|---|---|
| Yes | Permission is granted |
| No | Permission is explicitly denied |
| TBD | Decision has not been made |
| Conditional | Permission depends on an approved condition or business rule |
| N/A | The role or context does not apply to this action |

A `TBD` value must never be interpreted as `Yes`.

## 5. Scope definitions

Every permission must have an appropriate access scope.

| Scope | Meaning |
|---|---|
| Platform | Platform-wide resources and operations |
| Organization | Resources belonging to the authenticated account's organization |
| Own employee | Records belonging to the authenticated employee profile |
| Assigned resources | Resources explicitly assigned to the account, if this scope is approved |
| Specific resource | Access to an individually authorized resource |

Scope does not independently grant permission. Both permission and scope validation are required.

## 6. Role design requirements

The final matrix must define permissions for each approved role.

### Platform roles

The platform role list is not finalized.

Potential role names to evaluate:

- Platform Owner
- Platform Admin
- Platform Support

These are proposed names, not approved roles.

### Organization roles

The organization role list is not finalized.

Potential role names to evaluate:

- Organization Owner
- Organization Admin
- HR Manager
- Attendance Manager
- Employee

These are proposed names, not approved roles.

An employee may also receive an organization administrative role. In that case, the account can access its own employee features and the additional capabilities granted by its assigned role.

## 7. Permission catalogue

Every approved permission must have:

| Field | Description |
|---|---|
| Permission ID | Unique identifier |
| Module | Module that owns the operation |
| Resource | Resource being accessed |
| Action | Operation being performed |
| Context | Platform or Organization |
| Scope | Permitted resource boundary |
| Description | What the permission allows |
| Risk level | Normal or sensitive, as defined by the security design |

Recommended permission identifier format:

`module.resource.action`

Examples:

- `employees.create`
- `employees.view`
- `employees.update`
- `attendance.check_in`
- `attendance.check_out`
- `attendance.review`
- `leave.requests.submit`
- `leave.requests.approve`
- `organization.settings.update`
- `platform.organizations.create`

The final identifiers must be consistent across the backend, permission catalogue, and matrix.

## 8. Additional authorization rules

The matrix must also document special conditions that cannot be represented by a simple Yes/No value.

Examples:

- An employee can check in only when attendance policy permits it.
- An employee cannot approve their own leave request by default.
- An organization administrator cannot access another organization's employees.
- An attendance manager may review attendance but may not modify organization settings.
- Platform support access to organization data requires an explicitly approved process.

These conditions must be defined and enforced by the backend.

## 9. Open decisions

Before completing the matrix, the following decisions must be made:

1. Final platform roles.
2. Final organization roles.
3. Whether one account can hold multiple roles.
4. Whether organizations can create custom roles.
5. Whether roles can inherit permissions from other roles.
6. Whether direct permission assignment is supported.
7. Which roles can assign permissions to other accounts.
8. Whether organization owners have unrestricted organization-level administration.
9. Which actions require additional approval.
10. Whether platform support staff can access organization resources under controlled conditions.
11. Whether permission restrictions can apply to specific departments or assigned resources.

## 10. Approval and implementation rules

This matrix can become an implementation reference only after:

- The role list is approved.
- The permission catalogue is approved.
- Each role's permissions are reviewed.
- Access scopes are defined.
- Special conditions and delegation rules are documented.
- Platform and organization boundaries are verified.

Until then, this document remains a planning template and must not be used as the source of backend authorization decisions.
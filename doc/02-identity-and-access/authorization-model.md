# Authorization Model

**Status:** Draft

## 1. Purpose

This document defines how the Workforce SaaS decides what an authenticated account is allowed to access and perform.

Authentication confirms who the user is. Authorization determines what that user can do.

The backend is the final authority for all authorization decisions. Frontend visibility and route protection are only user-interface controls and must never replace backend permission checks.

## 2. Authorization contexts

The system has three authorization contexts.

### 2.1 Platform context

Used by authenticated platform accounts.

Platform permissions control access to platform-level capabilities, such as:

- Managing organizations.
- Managing platform accounts.
- Managing plans and subscriptions.
- Viewing platform-wide reports.
- Managing platform configuration.
- Handling support operations.
- Viewing platform audit records.

Platform permissions must not automatically grant access to an organization's private employee records.

### 2.2 Organization context

Used by authenticated organization accounts.

Each organization account belongs to exactly one organization. Its permissions apply only within that organization.

Organization permissions may control capabilities such as:

- Managing organization settings.
- Creating and managing employee accounts.
- Managing departments and designations.
- Configuring attendance and leave policies.
- Managing schedules and holidays.
- Reviewing attendance records.
- Approving leave requests.
- Managing payroll information.
- Viewing organization reports.
- Managing organization-level permissions.

An account belonging to one organization must never gain access to another organization through role assignment or permission changes.

### 2.3 Employee self-service context

Employee self-service controls access to the authenticated employee's own permitted information and actions.

Examples include:

- Viewing and updating permitted profile information.
- Viewing personal attendance records.
- Submitting leave requests.
- Viewing assigned schedules.
- Viewing permitted payroll information.
- Accessing personal documents.
- Managing permitted account settings.

Employee self-service is not a separate login or organization. It is an access scope within the authenticated organization account.

An employee may also have additional organization permissions if assigned an administrative role.

## 3. Core authorization principles

The following rules apply throughout the system:

1. **Backend enforcement:** Every protected backend action must perform authorization checks.
2. **Deny by default:** Access is denied unless the required permission and access conditions are satisfied.
3. **Context separation:** Platform permissions and organization permissions must be evaluated independently.
4. **Tenant isolation:** Organization accounts can access only resources belonging to their organization.
5. **Resource ownership:** Access to a resource must be checked independently of role permissions.
6. **Least privilege:** Accounts should receive only the permissions required for their responsibilities.
7. **Consistent permissions:** Permission identifiers must follow a consistent naming convention.
8. **Auditing:** Sensitive administrative actions must be recorded.
9. **No frontend trust:** Frontend role names, hidden buttons, and route restrictions are not security controls.

## 4. Permission model

Permissions represent specific actions that an account is allowed to perform.

Each permission must have a unique and consistent identifier.

Recommended naming pattern:

`module.resource.action`

Examples:

- `employees.create`
- `employees.view`
- `employees.update`
- `employees.delete`
- `attendance.view`
- `attendance.review`
- `leave.approve`
- `payroll.view`
- `organization.settings.update`
- `platform.organizations.create`

The final permission catalogue will define all permission identifiers, descriptions, scopes, and applicable resources.

Permissions should represent meaningful business actions rather than individual frontend buttons.

## 5. Role-based access control (RBAC)

The system will use Role-Based Access Control (RBAC).

A role is a named collection of permissions. Assigning a role gives an account the permissions included in that role.

Conceptual relationship:

- An account receives one or more roles.
- Each role contains one or more permissions.
- The backend evaluates the account's effective permissions before allowing an action.

Roles are permission bundles, not trusted frontend labels.

For example, an organization might eventually define roles such as:

- Organization Owner
- Organization Admin
- HR Manager
- Attendance Manager
- Employee

These are illustrative role names, not a finalized role hierarchy or permission assignment.

Platform roles and organization roles must be defined separately.

## 6. Organization-specific access

Organization authorization must always use the organization associated with the authenticated organization account.

The backend must:

1. Authenticate the organization account.
2. Identify its associated organization.
3. Load its assigned organization roles and permissions.
4. Check whether the requested action is permitted.
5. Verify that the requested resource belongs to the same organization.
6. Apply any additional ownership or business-rule restrictions.
7. Allow or deny the action.

The client must not be trusted to select another organization by changing an organization ID in a request.

An organization account cannot access another organization's records, even if the account has a role with broad permissions inside its own organization.

## 7. Employee self-service authorization

Employee self-service access must be restricted to the employee profile associated with the authenticated account.

For example:

- An employee can view their own attendance records.
- An employee can submit their own leave request.
- An employee cannot view another employee's private payroll information unless separately authorized.
- An employee cannot approve their own leave request unless an explicitly approved business rule permits it.

For requests involving employee resources, the backend must verify the relationship between the authenticated account, its employee profile, and the requested resource.

An employee's own access does not automatically grant access to every employee-related operation.

## 8. Platform authorization

Platform authorization must use platform accounts, platform roles, and platform permissions.

Platform authorization must remain separate from organization authorization.

A platform administrator must not automatically become an organization administrator.

If a person works as both a platform administrator and an employee in an organization, the person uses separate platform and organization accounts, as defined in the Identity Model.

Any approved platform support access to organization data must follow a separately defined and audited process.

## 9. Role assignment and permission management

The system must support controlled role assignment.

The authorization design must define:

- Who can create roles.
- Who can update roles.
- Who can assign roles to accounts.
- Who can remove role assignments.
- Whether predefined roles can be modified.
- Whether custom roles are supported.
- Whether direct custom permission assignments are supported.
- Whether roles can be assigned to other administrators.
- Whether role assignment requires additional approval.

Role assignment must never allow an account to grant permissions beyond its own authorized delegation limits.

Changes to roles, permissions, and assignments must be auditable.

The final delegation rules remain an open design task.

## 10. Resource-level authorization

A permission check alone is not sufficient for every operation.

The backend must also verify that the requested resource is accessible to the authenticated account.

Examples:

- An organization admin can view employees only within their organization.
- An employee can view only their own private records unless additional permissions allow otherwise.
- An attendance manager can review attendance records only within their authorized organization scope.
- A platform user cannot access organization payroll records simply because they have platform-level access.

Resource ownership, organization scope, record status, and applicable business rules must be checked independently of role permissions.

## 11. Authorization decision process

Every protected backend action should follow this general process:

1. Confirm that the account is authenticated.
2. Confirm the correct authorization context.
3. Confirm that the account is active and allowed to perform actions.
4. Resolve the account's effective permissions.
5. Check the required permission.
6. Verify organization scope and resource ownership.
7. Verify applicable business rules and restrictions.
8. Allow or deny the request.
9. Record the action when audit logging is required.

If any required check fails, the backend must deny access.

## 12. Frontend authorization behavior

The frontend may use authorization information to improve the user experience.

Examples:

- Show or hide navigation items.
- Show or hide action buttons.
- Protect frontend routes.
- Display access-denied messages.
- Adapt dashboards to the account's permissions.

However:

- Frontend permission checks are not security enforcement.
- The frontend must not determine the final permissions.
- A user must not gain access by manually changing frontend state or making direct API requests.
- The backend must independently validate every protected request.

## 13. Audit requirements

The system must record sensitive authorization-related actions.

Examples include:

- Role creation and modification.
- Permission changes.
- Role assignments and removals.
- Changes to administrative access.
- Sensitive employee record access or modification, where required.
- Platform support access to organization data.
- Failed or suspicious authorization attempts, where appropriate.

Audit records should capture:

- Acting account.
- Authorization context.
- Organization ID, when applicable.
- Action performed.
- Affected resource.
- Timestamp.
- Relevant outcome.
- Additional request metadata where appropriate.

Audit records must not be editable through ordinary application operations.

## 14. Error handling

The backend must return consistent authorization errors.

Recommended behavior:

- Unauthenticated request: authentication error.
- Authenticated account without the required permission: forbidden response.
- Resource outside the account's permitted scope: deny access without exposing private information.
- Inactive or suspended account: deny access according to account-status rules.

The system must avoid revealing sensitive resource details through authorization error messages.

## 15. Open design decisions

The following decisions must be finalized before implementation:

1. Final platform role list.
2. Final organization role list.
3. Whether roles support inheritance or hierarchy.
4. Whether organizations can create custom roles.
5. Whether direct custom permission assignment is supported.
6. Whether accounts can hold multiple roles.
7. How effective permissions are calculated when multiple roles are assigned.
8. Who can assign roles and permissions.
9. Delegation limits for organization owners and administrators.
10. Whether certain high-risk actions require additional approval.
11. Whether platform support staff can receive temporary organization access.
12. How permission changes affect active sessions and cached authorization data.
13. Final permission catalogue and permission matrix.

These decisions will be documented in the Permission Matrix and related authorization design documents.

## 16. Architecture constraints

The implementation must follow these constraints:

- Platform and organization authorization must remain separate.
- Each organization account belongs to one organization only.
- Organization permissions must never cross tenant boundaries.
- Employee self-service access must be tied to the authenticated employee profile.
- Roles must represent permission bundles.
- The backend must enforce authorization for every protected operation.
- Resource ownership and tenant scope must be verified independently.
- Frontend authorization must never replace backend enforcement.
- Sensitive administrative actions must be auditable.
- Authorization logic should be reusable and consistent across backend modules.

## 17. Approval criteria

This document can be approved when:

- Authorization contexts are clearly defined.
- Platform and organization access boundaries are understood.
- Employee self-service access is defined.
- Backend enforcement requirements are accepted.
- Resource ownership and tenant isolation requirements are accepted.
- The role and permission design is ready to be finalized in the permission matrix.
# Identity Model

**Status:** Draft — conceptual identity decisions defined; database design pending  
**Version:** 1.1  
**Document:** Identity and Access — Identity Model

## 1. Purpose

This document defines the identity concepts and relationships used by Lead Bangladesh Workforce SaaS.

It establishes how the system represents:

- People.
- User accounts.
- Employee profiles.
- Organization access.
- Platform access.
- Authentication sessions.

The identity model must support separate organization accounts, secure authentication, and strict separation between Platform and Organization access.

This document defines conceptual relationships, not final database schemas.

## 2. Core Identity Concepts

### 2.1 Person

A person is a real individual who may interact with the system.

The system must not assume that one person has only one login account across the entire SaaS.

The same real person may have separate accounts and employee profiles in different organizations.

A global Person database record is not required by the current product requirements. Whether one is needed later will be reviewed separately.

### 2.2 User Account

A User Account represents a login identity.

It contains or references information such as:

- Login email or username.
- Password credentials.
- Account status.
- Email verification status.
- Authentication security information.
- Account creation and update timestamps.

Each account belongs to one defined access scope.

There are exactly two conceptual account types:

- **Platform Account:** Used for platform administration and support.
- **Organization Account:** Used to access one specific organization.

An Employee Account is not a separate account type. It is an Organization Account associated with an Employee Profile.

A single account must not be used to switch between organizations.

The physical database representation of these account types remains an open design decision.

### 2.3 Employee Profile

An Employee Profile represents a person's employment identity within one organization.

It contains or references:

- Employee code.
- Personal information.
- Employment information.
- Department and designation.
- Manager relationship.
- Joining date.
- Work arrangement.
- Assigned work location.
- Employment status.

An Employee Profile:

- Belongs to exactly one organization.
- Represents one person's employment identity within that organization.
- Must not be shared across multiple organizations.
- Must be associated with exactly one Organization Account.
- Must belong to the same organization as its associated Organization Account.
- Retains relevant employment history when employment ends.

The same real person working for another organization receives a separate employee profile and a separate Organization Account there.

### 2.4 Organization Access

Organization access represents the authorization context of an Organization Account.

It determines:

- Which organization the account belongs to.
- Which organization roles are assigned.
- Which permissions are granted.
- Whether the account can access organization operations.

An Organization Account must belong to exactly one organization.

An Organization Account associated with an Employee Profile is an employee account. An Organization Account without an Employee Profile may be used for an administrative account if the organization permits it.

The detailed role and permission model is defined in `authorization-model.md`.

### 2.5 Platform Access

Platform access represents the authorization context used to administer or support the SaaS platform.

It includes:

- Platform Account.
- Platform roles.
- Platform permissions.
- Platform account status.

Platform access is separate from organization access.

A Platform Account must not automatically gain access to organization operations or employee records.

Platform access is a conceptual authorization context. This document does not assume that a separate Platform Access database entity or collection is required.

### 2.6 Session

A Session represents an authenticated login session.

It is associated with exactly one authenticated account and contains the information required to validate authenticated requests.

A session must remain associated with its original account type and access scope.

A session must not allow an account to change its organization identity or switch to another organization's context.

Session expiration, refresh, revocation, and security rules are defined in `authentication.md`.

## 3. Confirmed Identity Decisions

### 3.1 Separate Account for Each Organization

**Decision: Approved**

Each organization requires a separate login account for its employees.

For example:

- Rahim's account in Company A is separate from Rahim's account in Company B.
- Each account has independent login credentials.
- Each account has access to only its assigned organization.
- An account cannot switch between organizations.

### 3.2 One Employee Profile per Organization

**Decision: Approved**

One Employee Profile represents one person's employment identity within one organization.

An Employee Profile cannot be shared across organizations.

Every Employee Profile must be associated with exactly one Organization Account belonging to the same organization.

### 3.3 Employee Account Creation

**Decision: Approved**

Employee accounts are created through the Organization employee creation and onboarding workflow.

Employees cannot independently register themselves into an organization.

The onboarding process creates the required Employee Profile and associated Organization Account.

An employee account is therefore an Organization Account linked to an Employee Profile, not a third account type.

### 3.4 Platform and Employee Accounts

**Decision: Separate access identities**

Platform access and organization employee access must remain separate.

A person who works as a platform administrator and also works as an employee in an organization must use separate accounts for those access scopes.

Platform permissions must never be inherited by an Organization Account, or vice versa.

## 4. Conceptual Relationships

The following relationships define the target identity model.

| Relationship | Cardinality | Rule |
|---|---|---|
| Organization → Organization Accounts | One-to-many | An organization can have multiple accounts |
| Organization Account → Organization | Exactly one | Every Organization Account belongs to one organization |
| Organization Account → Employee Profile | Zero or one | An employee account must have exactly one; an administrative account may have none |
| Employee Profile → Organization Account | Exactly one | Every Employee Profile has exactly one associated Organization Account |
| Employee Profile → Organization | Exactly one | Every Employee Profile belongs to one organization |
| Platform Account → Platform access context | Exactly one | A Platform Account authenticates within the Platform access context; this does not imply a separate database entity |
| Session → Authenticated Account | Exactly one | A session belongs to one authenticated account |

**Same-organization relationship constraint:**

An Organization Account and its associated Employee Profile must belong to the same organization.

For example:

- Account A belongs to Company A.
- Employee Profile A belongs to Company A.
- Account A may be associated with Employee Profile A.

However:

- Account A belongs to Company A.
- Employee Profile B belongs to Company B.
- Account A must not be associated with Employee Profile B.

The backend must enforce this rule whenever an employee profile is created, linked, updated, or accessed.

An organization administrator or HR user may have an Organization Account without an Employee Profile if the organization permits administrative accounts that are not employee records.

If an organization administrator is also an employee, the same Organization Account may be associated with that Employee Profile and granted additional permissions.

This avoids creating duplicate login accounts for the same person within one organization.

## 5. Example Scenarios

### Scenario A — Employee of One Organization

Rahim works at Company A.

- One Organization Account.
- One Employee Profile.
- Both belong to Company A.
- Access only to Company A.

### Scenario B — Employee of Two Organizations

Rahim works at Company A and Company B.

Company A:
- Account A.
- Employee Profile A.
- Company A access.

Company B:
- Account B.
- Employee Profile B.
- Company B access.

These identities remain separate.

Neither account can access the other organization's employee profile or organizational data.

### Scenario C — Organization Administrator Who Is Also an Employee

Karim works at Company A as an HR administrator.

- One Company A Organization Account.
- One Company A Employee Profile.
- Organization HR permissions assigned to that account.

Karim does not need a second Company A login account merely to perform HR operations.

### Scenario D — Platform Administrator and Organization Employee

Hasan is a platform administrator and also works at Company A.

- One Platform Account.
- One Company A Organization Account.
- One Company A Employee Profile associated with that Organization Account.

The two accounts have independent credentials, permissions, and sessions.

## 6. Account Lifecycle

An account has an authentication lifecycle independent of the employee's employment lifecycle.

Possible account statuses:

- Pending Activation.
- Active.
- Suspended.
- Disabled.

The exact transitions and rules are defined in `authentication.md`.

Account status determines whether the account can authenticate.

## 7. Employee Employment Lifecycle

An Employee Profile has a separate employment lifecycle.

Possible employment statuses include:

- Active.
- On Leave.
- Suspended.
- Terminated.
- Archived.

The final status list and transitions will be defined in the Organization employee lifecycle workflow.

Employment termination and account suspension are different operations.

For example:

- Terminating employment ends the employee's active employment relationship.
- Suspending an account blocks authentication.
- A terminated employee's historical attendance, leave, payroll, and employment records must remain available according to retention and authorization rules.

When employment is terminated, the associated Organization Account must lose normal employee access according to the termination workflow.

## 8. Identity and Data Isolation Rules

1. Every authenticated request must resolve to one authenticated account.
2. Organization Accounts must resolve to exactly one organization.
3. Platform Accounts must use the Platform authentication and authorization context.
4. Organization Accounts must not switch organizations.
5. Employee accounts must access only their associated Employee Profile and permitted resources.
6. An Organization Account and its associated Employee Profile must belong to the same organization.
7. Organization-owned data must be scoped to the authenticated account's organization.
8. Client-supplied organization identifiers must never be trusted without backend validation.
9. Platform and Organization permissions must be evaluated independently.
10. Account credentials must not be shared between organizations.
11. Historical employee records must not be deleted simply because employment ends.
12. An Employee Profile must not be linked to multiple Organization Accounts.
13. An Organization Account must not be linked to more than one Employee Profile.

## 9. Open Decisions for Later Documents

The following details are intentionally deferred:

- Exact User Account database schema.
- Whether Platform Accounts and Organization Accounts use separate collections or a shared account collection with strictly separated account types and authentication contexts.
- Whether organization access is stored directly on an account or through a separate membership collection.
- Employee Profile collection structure.
- Unique email and employee-code constraints.
- Account activation and invitation token design.
- Password and session implementation.
- Role and permission assignment structure.
- Account and employment lifecycle transition rules.
- Historical data retention and archival rules.

These decisions will be documented in the database, authentication, authorization, and workflow architecture documents.

## 10. Approval Criteria

This document can be approved when:

- Account types are clearly defined.
- Employee accounts are correctly defined as Organization Accounts associated with Employee Profiles.
- Organization Account isolation is established.
- Employee Profile ownership is clear.
- Organization Account and Employee Profile same-organization requirements are established.
- Platform and Organization access are separated.
- Account and employment lifecycles are distinguished.
- Conceptual relationships are agreed upon.
- Remaining implementation decisions are documented for later design.
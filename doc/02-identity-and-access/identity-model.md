# Identity Model

**Status:** Draft — conceptual identity decisions defined; database design pending  
**Version:** 1.0  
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

Account types:

- Platform Account.
- Organization Account.

A single account must not be used to switch between organizations.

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
- Represents one person within that organization.
- Must not be shared across multiple organizations.
- Must be associated with one organization-specific login account.
- Retains relevant employment history when employment ends.

The same real person working for another organization receives a separate employee profile there.

### 2.4 Organization Access

Organization access represents the authorization relationship between an organization account and its organization.

It determines:

- Which organization the account belongs to.
- Which organization roles are assigned.
- Which permissions are granted.
- Whether the account can access organization operations.

An organization account must have access to exactly one organization.

The detailed role and permission model is defined in `authorization-model.md`.

### 2.5 Platform Access

Platform access represents authorization to administer or support the SaaS platform.

It includes:

- Platform account.
- Platform roles.
- Platform permissions.
- Platform account status.

Platform access is separate from organization access.

A platform account must not automatically gain access to organization operations or employee records.

### 2.6 Session

A Session represents an authenticated login session.

It is associated with one user account and contains the information required to validate authenticated requests.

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

An employee profile cannot be shared across organizations.

### 3.3 Employee Account Creation

**Decision: Approved**

Employee accounts are created through the Organization employee creation and onboarding workflow.

Employees cannot independently register themselves into an organization.

The onboarding process creates the required employee profile and associated organization login account.

### 3.4 Platform and Employee Accounts

**Decision: Separate access identities**

Platform access and organization employee access must remain separate.

A person who works as a platform administrator and also works as an employee in an organization must use separate accounts for those access scopes.

Platform permissions must never be inherited by an organization employee account, or vice versa.

## 4. Conceptual Relationships

The following relationships define the target identity model.

| Relationship | Cardinality | Rule |
|---|---|---|
| Organization → Organization Accounts | One-to-many | An organization can have multiple accounts |
| Organization Account → Organization | Exactly one | An account belongs to one organization |
| Organization Account → Employee Profile | Zero or one | Employee accounts must have exactly one; administrative accounts may not |
| Employee Profile → Organization Account | Exactly one | Every employee profile has one login account |
| Employee Profile → Organization | Exactly one | Every employee profile belongs to one organization |
| Platform Account → Platform Access | Exactly one | A platform account has platform access |
| Session → User Account | Exactly one | A session belongs to one account |

An organization administrator or HR user may have an organization account without an employee profile if the organization permits administrative accounts that are not employee records.

If an organization administrator is also an employee, the same organization account may be associated with that employee profile and granted additional permissions.

This avoids creating duplicate login accounts for the same person within one organization.

## 5. Example Scenarios

### Scenario A — Employee of One Organization

Rahim works at Company A.

- One organization account.
- One employee profile.
- One organization relationship.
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

### Scenario C — Organization Administrator Who Is Also an Employee

Karim works at Company A as an HR administrator.

- One Company A account.
- One Company A employee profile.
- Organization HR permissions assigned to that account.

Karim does not need a second Company A login account merely to perform HR operations.

### Scenario D — Platform Administrator and Organization Employee

Hasan is a platform administrator and also works at Company A.

- One platform account.
- One Company A organization account.
- One Company A employee profile.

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

An employee profile has a separate employment lifecycle.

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

When employment is terminated, the associated organization account must lose normal employee access according to the termination workflow.

## 8. Identity and Data Isolation Rules

1. Every authenticated request must resolve to one user account.
2. Organization accounts must resolve to exactly one organization.
3. Platform accounts must use platform access context.
4. Organization accounts must not switch organizations.
5. Employee accounts must access only their associated employee profile and permitted resources.
6. Organization-owned data must be scoped to the authenticated account's organization.
7. Client-supplied organization identifiers must never be trusted without backend validation.
8. Platform and organization permissions must be evaluated independently.
9. Account credentials must not be shared between organizations.
10. Historical employee records must not be deleted simply because employment ends.

## 9. Open Decisions for Later Documents

The following details are intentionally deferred:

- Exact User Account database schema.
- Whether organization access is stored directly on an account or through a separate membership collection.
- Employee profile collection structure.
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
- Organization account isolation is established.
- Employee profile ownership is clear.
- Platform and organization access are separated.
- Account and employment lifecycles are distinguished.
- Conceptual relationships are agreed upon.
- Remaining implementation decisions are documented for later design.
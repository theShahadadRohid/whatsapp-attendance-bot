# Employee Management Module

**Product:** HR & Workforce Management SaaS  
**Document type:** Database and module specification  
**Version:** 1.1  
**Status:** Draft — architecture decisions established

## 1. Purpose

The Employee Management Module manages employees belonging to an organization.

It provides a centralized employee profile and manages the employee's organizational relationship throughout their employment lifecycle.

Every employee must have a login account and must belong to exactly one organization.

An individual cannot have employee profiles in multiple organizations.

## 2. Confirmed architectural decisions

| Decision | Approved design |
|---|---|
| Multiple organizations per employee | Not allowed |
| Employee code | Automatic and manual |
| Employee login account | Required |
| Employee profile | One organization only |
| Employment history | Multiple historical records allowed |

These decisions are foundational and must be respected by all related modules.

## 3. Module responsibilities

- Create employee profiles.
- View and update employee information.
- Manage employee identification and employee codes.
- Manage personal and contact information.
- Manage employment information.
- Assign departments and designations.
- Manage employee status.
- Link employee profiles to mandatory login accounts.
- Manage onboarding and offboarding.
- Maintain employment history.
- Activate, suspend, terminate and archive employees.

## 4. Proposed collections

### 4.1 `employees`

**Purpose:** Stores the employee's primary profile and organization relationship.

Proposed fields:

**Identity**
- `_id`: ObjectId
- `organizationId`: ObjectId, required
- `userAccountId`: ObjectId, required and unique
- `employeeCode`: String, required
- `employeeCodeSource`: `automatic | manual`

**Personal information**
- `firstName`: String
- `lastName`: String
- `preferredName`: String, optional
- `dateOfBirth`: Date, optional
- `gender`: String, optional, subject to approved data policy
- `profilePhoto`: Object, optional

**Contact information**
- `personalEmail`: String, optional
- `phone`: String
- `alternativePhone`: String, optional
- `address`: Object

**Lifecycle**
- `status`: String
- `createdBy`: ObjectId
- `updatedBy`: ObjectId
- `createdAt`: Date
- `updatedAt`: Date

### 4.2 `employment_records`

**Purpose:** Stores employment details and preserves historical changes.

Proposed fields:

- `_id`: ObjectId
- `organizationId`: ObjectId
- `employeeId`: ObjectId
- `departmentId`: ObjectId, optional
- `designationId`: ObjectId, optional
- `employmentType`: String
- `employmentCategory`: String
- `joiningDate`: Date
- `confirmationDate`: Date, optional
- `contractStartDate`: Date, optional
- `contractEndDate`: Date, optional
- `reportingManagerId`: ObjectId, optional
- `employmentStatus`: String
- `effectiveFrom`: Date
- `effectiveUntil`: Date, optional
- `createdBy`: ObjectId
- `createdAt`: Date
- `updatedAt`: Date

A new employment record should be created when a significant employment change needs historical preservation.

Only one employment record should represent the current active employment period at a time.

### 4.3 Employee code management

Organizations may choose either code-generation method.

**Automatic**
- Generate employee codes automatically.
- Ensure uniqueness within the organization.
- Support organization-specific prefixes and formats.
- Prevent duplicate codes during concurrent employee creation.

**Manual**
- Allow authorized administrators to enter employee codes.
- Validate uniqueness within the organization.
- Reject duplicate codes.

Both methods use the same `employeeCode` field.

`employeeCodeSource` identifies whether the code was automatically generated or manually entered.

Organization-level employee code settings should be documented in Organization Settings.

### 4.4 Related collections

These are separate module responsibilities:

- `user_accounts`: employee login identity.
- `organization_memberships`: organization access and authorization.
- `departments`: organization department management.
- `designations`: organization designation management.
- `employee_documents`: employee documents.
- `employee_bank_accounts`: financial account information.
- `employee_emergency_contacts`: emergency contact information.

## 5. Relationships

- One organization has many employees.
- Each employee belongs to exactly one organization.
- Each employee must have exactly one associated user account.
- Each employee account can be linked to only one employee profile.
- One employee can have multiple employment records over time.
- One employee can have many attendance records.
- One employee can submit many leave requests.
- One employee can have multiple payroll records.
- An organization has many organization memberships.
- A user account may have organization membership for its authorized organization.

An employee's organization membership and employee profile must refer to the same organization.

## 6. Employee lifecycle

Proposed employment statuses:

- Draft
- Pending
- Active
- Suspended
- Resigned
- Terminated
- Archived

`At Leave` is not an employment status. It is a derived daily attendance/workforce status based on approved leave.

## 7. Account creation and employee onboarding

Employee creation must follow this sequence:

1. Authorized organization administrator starts employee creation.
2. The system validates employee information.
3. The system creates or provisions the mandatory user account.
4. The system establishes the organization membership and employee access.
5. The system generates or validates the employee code.
6. The system creates the employee profile.
7. The system creates the initial employment record.
8. The system commits the operation only when all required records are valid.

The process must handle duplicate accounts, duplicate employee codes and partial failures safely.

Employee login credentials must never be stored directly in the employee document.

## 8. Access control

- Super Admin: platform-level oversight according to platform permissions.
- Platform Admin: platform operations according to assigned permissions.
- Support: restricted support access.
- Organization Owner: full organization employee management.
- Organization Admin: employee management according to permissions.
- Organization Moderator: explicitly granted employee permissions.
- Employee: access to their own permitted profile information.

All employee operations must enforce organization-level data isolation.

## 9. Data integrity and indexes

Proposed indexes:

- Unique `{ organizationId: 1, employeeCode: 1 }`.
- Unique `{ userAccountId: 1 }`.
- `{ organizationId: 1, status: 1 }`.
- `{ organizationId: 1, createdAt: -1 }`.
- `{ employeeId: 1, effectiveFrom: -1 }` on employment records.
- `{ organizationId: 1, employeeId: 1 }` on employment records.

Additional constraints:

- `organizationId` is required.
- `userAccountId` is required and unique.
- `employeeCode` is required and unique within its organization.
- Employee account membership must match the employee's organization.
- Employment history must not be overwritten unnecessarily.
- Deactivating an employee must not delete attendance or payroll history.
- Employee account access and employment status must be managed independently.
- Sensitive personal information must have restricted access.
- Employee archival must follow the retention policy.

## 10. Deletion and archival

Employee deletion must not cascade-delete attendance, leave, payroll or audit history.

The default operation should be archival or deactivation.

Permanent deletion must follow the platform's data-retention and legal requirements.

## 11. Pending design decisions

- Exact mandatory personal information fields.
- Employee code prefix and generation format.
- Whether employee email is unique per organization.
- Supported employment types and categories.
- Whether department and designation are mandatory at onboarding.
- Whether employees can edit their personal information.
- User account recovery and deactivation behavior.
- Detailed employee document and bank-account policies.

## 12. Completion criteria

The module is ready for implementation after:

1. Employee collection specification is approved.
2. Employment record specification is approved.
3. User account and membership relationships are verified.
4. Employee code generation is specified.
5. Field types and validation rules are finalized.
6. Indexes and constraints are approved.
7. Employee ERD is approved.
8. Existing employee data migration is mapped.
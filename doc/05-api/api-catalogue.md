# API Catalogue

**Status:** Draft — endpoints not yet approved

## 1. Purpose

This document maintains the central inventory of planned API endpoints for the Lead Bangladesh Workforce SaaS.

It identifies the API operations required by the system and organizes them according to their responsible modules.

The catalogue will help us:

- Identify required API operations.
- Define responsibilities for each endpoint.
- Maintain consistent API naming and structure.
- Separate Platform, Organization, and Employee operations.
- Document authentication and authorization requirements.
- Identify tenant scope and resource ownership rules.
- Plan frontend and backend integration.
- Track endpoint review and implementation status.

**Important:** This catalogue is an architecture planning document. Listing an endpoint here does not mean it is approved or ready for implementation.

No endpoint should be implemented solely because it appears in this catalogue.

---

## 2. API Organization

Organize endpoint specifications into the following groups.

| Group | Responsibility |
|---|---|
| Shared Identity and Authentication | Authentication, sessions, invitations, password management |
| Platform | Platform administration and organization lifecycle management |
| Organization | Organization administration and workforce management |
| Employee | Employee self-service operations |
| Shared Notifications and Files | Shared notification and file management services |

Each endpoint must have one clearly identified owner.

An endpoint may interact with other modules, but that does not transfer ownership of their business rules or data.

---

## 3. API Route Structure

The proposed API base structure is:

```text
/api/v1
```

Recommended namespaces:

```text
/api/v1/auth
/api/v1/platform
/api/v1/organization
/api/v1/employee
/api/v1/shared
```

Authentication routes may be separated into platform and organization contexts where necessary.

Examples:

```text
/api/v1/platform/auth/login
/api/v1/organization/auth/login
/api/v1/organization/employees
/api/v1/employee/attendance
```

These routes are illustrative. Final paths must be reviewed before approval.

---

## 4. Endpoint Specification Requirements

Every endpoint must have a complete specification.

| Field | Description |
|---|---|
| Endpoint ID | Unique endpoint reference |
| Endpoint name | Clear operation name |
| Module | Responsible module |
| Method | HTTP method |
| Path | Proposed API route |
| Purpose | What the endpoint does |
| Actor | Who can perform the operation |
| Authentication | Required authentication context |
| Permission | Required permission |
| Tenant scope | Platform, Organization, Own Employee, or Shared |
| Resource ownership | Ownership and access validation |
| Request schema | Parameters and body structure |
| Response schema | Successful response structure |
| Validation | Input and business validation rules |
| Side effects | Database changes and other operations |
| Errors | Expected error conditions |
| Idempotency | Whether duplicate requests must be prevented |
| Status | Current documentation and approval status |

Every endpoint must also follow `05-api/api-standards.md`.

---

## 5. Shared Identity and Authentication APIs

**Owner:** Shared Identity Services

**Purpose:** Handle authentication and account security for platform and organization accounts.

### 5.1 Authentication

Potential endpoints:

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| AUTH-001 | POST | `/platform/auth/login` | Authenticate a platform account |
| AUTH-002 | POST | `/organization/auth/login` | Authenticate an organization account |
| AUTH-003 | POST | `/platform/auth/refresh` | Refresh platform authentication |
| AUTH-004 | POST | `/organization/auth/refresh` | Refresh organization authentication |
| AUTH-005 | POST | `/platform/auth/logout` | End platform session |
| AUTH-006 | POST | `/organization/auth/logout` | End organization session |
| AUTH-007 | GET | `/platform/auth/me` | Retrieve authenticated platform account |
| AUTH-008 | GET | `/organization/auth/me` | Retrieve authenticated organization account |

### 5.2 Account activation and invitations

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| AUTH-009 | POST | `/organization/invitations/accept` | Accept an organization account invitation |
| AUTH-010 | POST | `/organization/invitations/resend` | Request or perform invitation resend, subject to authorization |
| AUTH-011 | POST | `/organization/auth/activate` | Activate an invited organization account |

Invitation creation and management permissions belong to the relevant organization administration workflows.

### 5.3 Password management

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| AUTH-012 | POST | `/platform/auth/forgot-password` | Request platform password reset |
| AUTH-013 | POST | `/platform/auth/reset-password` | Reset platform account password |
| AUTH-014 | POST | `/organization/auth/forgot-password` | Request organization password reset |
| AUTH-015 | POST | `/organization/auth/reset-password` | Reset organization account password |
| AUTH-016 | PATCH | `/platform/auth/change-password` | Change authenticated platform account password |
| AUTH-017 | PATCH | `/organization/auth/change-password` | Change authenticated organization account password |

### 5.4 Session management

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| AUTH-018 | GET | `/platform/auth/sessions` | List platform account sessions |
| AUTH-019 | DELETE | `/platform/auth/sessions/:sessionId` | Revoke a platform session |
| AUTH-020 | GET | `/organization/auth/sessions` | List organization account sessions |
| AUTH-021 | DELETE | `/organization/auth/sessions/:sessionId` | Revoke an organization session |

**Architecture notes:**

- Platform and organization authentication must remain separate.
- Each organization account belongs to exactly one organization.
- Employee self-service uses organization authentication.
- An employee must not have a separate employee authentication identity.
- Authentication context must be validated on every protected request.

---

## 6. Platform APIs

**Owner:** Platform Module

**Purpose:** Manage the SaaS platform, organizations, platform users, subscriptions, and platform-level operations.

### 6.1 Platform dashboard

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| PLAT-001 | GET | `/platform/dashboard` | Retrieve platform dashboard summary |
| PLAT-002 | GET | `/platform/dashboard/statistics` | Retrieve platform statistics |

### 6.2 Organization management

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| PLAT-003 | GET | `/platform/organizations` | List organizations |
| PLAT-004 | GET | `/platform/organizations/:organizationId` | Retrieve organization details |
| PLAT-005 | POST | `/platform/organizations` | Create an organization |
| PLAT-006 | PATCH | `/platform/organizations/:organizationId` | Update organization information |
| PLAT-007 | PATCH | `/platform/organizations/:organizationId/status` | Change organization status |
| PLAT-008 | GET | `/platform/organizations/:organizationId/overview` | Retrieve organization overview |

### 6.3 Subscription management

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| PLAT-009 | GET | `/platform/subscription-plans` | List subscription plans |
| PLAT-010 | POST | `/platform/subscription-plans` | Create subscription plan |
| PLAT-011 | PATCH | `/platform/subscription-plans/:planId` | Update subscription plan |
| PLAT-012 | GET | `/platform/organizations/:organizationId/subscription` | Retrieve organization subscription |
| PLAT-013 | PATCH | `/platform/organizations/:organizationId/subscription` | Change organization subscription |

### 6.4 Platform users and permissions

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| PLAT-014 | GET | `/platform/users` | List platform users |
| PLAT-015 | POST | `/platform/users` | Create platform user |
| PLAT-016 | GET | `/platform/users/:userId` | Retrieve platform user |
| PLAT-017 | PATCH | `/platform/users/:userId` | Update platform user |
| PLAT-018 | PATCH | `/platform/users/:userId/status` | Change platform user status |
| PLAT-019 | GET | `/platform/roles` | List platform roles |
| PLAT-020 | GET | `/platform/permissions` | List platform permissions |
| PLAT-021 | PATCH | `/platform/users/:userId/roles` | Manage platform user roles |

### 6.5 Platform audit and configuration

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| PLAT-022 | GET | `/platform/audit-logs` | Retrieve platform audit logs |
| PLAT-023 | GET | `/platform/configuration` | Retrieve platform configuration |
| PLAT-024 | PATCH | `/platform/configuration` | Update permitted platform configuration |

**Architecture notes:**

- All endpoints require platform authentication and appropriate platform permissions.
- Platform operations must not automatically receive unrestricted organization access.
- Organization status changes must follow documented lifecycle rules.
- Subscription and organization lifecycle operations must be audited.

---

## 7. Organization APIs

**Owner:** Organization Module

**Purpose:** Manage organization configuration, employees, workforce operations, and organization-owned business records.

### 7.1 Organization dashboard and settings

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| ORG-001 | GET | `/organization/dashboard` | Retrieve organization dashboard |
| ORG-002 | GET | `/organization/profile` | Retrieve organization profile |
| ORG-003 | PATCH | `/organization/profile` | Update organization profile |
| ORG-004 | GET | `/organization/settings` | Retrieve organization settings |
| ORG-005 | PATCH | `/organization/settings` | Update permitted organization settings |

### 7.2 Organization users and access management

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| ORG-006 | GET | `/organization/users` | List organization accounts |
| ORG-007 | POST | `/organization/users` | Create an organization account where permitted |
| ORG-008 | GET | `/organization/users/:userId` | Retrieve organization account |
| ORG-009 | PATCH | `/organization/users/:userId` | Update permitted account information |
| ORG-010 | PATCH | `/organization/users/:userId/status` | Change organization account status |
| ORG-011 | GET | `/organization/roles` | List organization roles |
| ORG-012 | GET | `/organization/permissions` | List available organization permissions |
| ORG-013 | PATCH | `/organization/users/:userId/roles` | Manage organization account roles |

The account creation workflow must distinguish employee accounts from organization administration accounts.

Employee account creation must follow employee onboarding rather than an independent employee registration process.

### 7.3 Employee administration

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| ORG-014 | GET | `/organization/employees` | List organization employees |
| ORG-015 | POST | `/organization/employees` | Create employee and initiate onboarding |
| ORG-016 | GET | `/organization/employees/:employeeId` | Retrieve employee details |
| ORG-017 | PATCH | `/organization/employees/:employeeId` | Update employee information |
| ORG-018 | PATCH | `/organization/employees/:employeeId/status` | Change employment status |
| ORG-019 | POST | `/organization/employees/:employeeId/invitations` | Initiate or resend employee account invitation |
| ORG-020 | GET | `/organization/employees/:employeeId/history` | Retrieve employee history |

### 7.4 Departments and designations

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| ORG-021 | GET | `/organization/departments` | List departments |
| ORG-022 | POST | `/organization/departments` | Create department |
| ORG-023 | GET | `/organization/departments/:departmentId` | Retrieve department |
| ORG-024 | PATCH | `/organization/departments/:departmentId` | Update department |
| ORG-025 | PATCH | `/organization/departments/:departmentId/status` | Change department status |
| ORG-026 | GET | `/organization/designations` | List designations |
| ORG-027 | POST | `/organization/designations` | Create designation |
| ORG-028 | PATCH | `/organization/designations/:designationId` | Update designation |
| ORG-029 | PATCH | `/organization/designations/:designationId/status` | Change designation status |

### 7.5 Work locations and schedules

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| ORG-030 | GET | `/organization/work-locations` | List work locations |
| ORG-031 | POST | `/organization/work-locations` | Create work location |
| ORG-032 | PATCH | `/organization/work-locations/:locationId` | Update work location |
| ORG-033 | GET | `/organization/work-schedules` | List work schedules |
| ORG-034 | POST | `/organization/work-schedules` | Create work schedule |
| ORG-035 | PATCH | `/organization/work-schedules/:scheduleId` | Update work schedule |
| ORG-036 | GET | `/organization/schedule-assignments` | List schedule assignments |
| ORG-037 | POST | `/organization/schedule-assignments` | Assign schedules to employees |
| ORG-038 | PATCH | `/organization/schedule-assignments/:assignmentId` | Update schedule assignment |
| ORG-039 | GET | `/organization/holidays` | List organization holidays |
| ORG-040 | POST | `/organization/holidays` | Create holiday |
| ORG-041 | PATCH | `/organization/holidays/:holidayId` | Update holiday |

### 7.6 Attendance administration

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| ORG-042 | GET | `/organization/attendance` | List attendance records |
| ORG-043 | GET | `/organization/attendance/:attendanceId` | Retrieve attendance details |
| ORG-044 | PATCH | `/organization/attendance/:attendanceId` | Perform permitted attendance correction |
| ORG-045 | GET | `/organization/attendance/policies` | List attendance policies |
| ORG-046 | POST | `/organization/attendance/policies` | Create attendance policy |
| ORG-047 | PATCH | `/organization/attendance/policies/:policyId` | Update attendance policy |
| ORG-048 | GET | `/organization/attendance/reviews` | List attendance review records |
| ORG-049 | POST | `/organization/attendance/:attendanceId/reviews` | Create attendance review record |

### 7.7 Leave administration

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| ORG-050 | GET | `/organization/leave-requests` | List organization leave requests |
| ORG-051 | GET | `/organization/leave-requests/:leaveRequestId` | Retrieve leave request |
| ORG-052 | POST | `/organization/leave-requests/:leaveRequestId/approve` | Approve leave request |
| ORG-053 | POST | `/organization/leave-requests/:leaveRequestId/reject` | Reject leave request |
| ORG-054 | GET | `/organization/leave-types` | List leave types |
| ORG-055 | POST | `/organization/leave-types` | Create leave type |
| ORG-056 | PATCH | `/organization/leave-types/:leaveTypeId` | Update leave type |
| ORG-057 | GET | `/organization/leave-policies` | List leave policies |
| ORG-058 | POST | `/organization/leave-policies` | Create leave policy |
| ORG-059 | PATCH | `/organization/leave-policies/:policyId` | Update leave policy |
| ORG-060 | GET | `/organization/leave-balances` | List employee leave balances |
| ORG-061 | PATCH | `/organization/leave-balances/:balanceId` | Perform permitted leave balance adjustment |

### 7.8 Payroll administration

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| ORG-062 | GET | `/organization/payroll` | List payroll records |
| ORG-063 | POST | `/organization/payroll` | Initiate payroll processing |
| ORG-064 | GET | `/organization/payroll/:payrollId` | Retrieve payroll details |
| ORG-065 | POST | `/organization/payroll/:payrollId/finalize` | Finalize payroll |
| ORG-066 | GET | `/organization/salary-structures` | List salary structures |
| ORG-067 | POST | `/organization/salary-structures` | Create salary structure |
| ORG-068 | PATCH | `/organization/salary-structures/:structureId` | Update salary structure |
| ORG-069 | GET | `/organization/payroll-settings` | Retrieve payroll settings |
| ORG-070 | PATCH | `/organization/payroll-settings` | Update payroll settings |
| ORG-071 | GET | `/organization/payslips` | List organization payslips |

### 7.9 Organization reports and audit

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| ORG-072 | GET | `/organization/reports/attendance` | Generate attendance report |
| ORG-073 | GET | `/organization/reports/leave` | Generate leave report |
| ORG-074 | GET | `/organization/reports/payroll` | Generate payroll report |
| ORG-075 | GET | `/organization/audit-logs` | Retrieve organization audit logs |

**Architecture notes:**

- Every organization endpoint must use the authenticated organization's context.
- Organization-owned resources must be scoped to that organization.
- Employee account creation and employee profile creation must follow a consistent onboarding workflow.
- Approval, payroll, and attendance correction operations require appropriate permissions and audit records.
- Final endpoint grouping may change as domain modeling progresses.

---

## 8. Employee Self-Service APIs

**Owner:** Employee Module

**Purpose:** Allow an authenticated employee to access and manage their permitted employment-related information.

These endpoints use organization authentication and the employee profile associated with the authenticated account.

### 8.1 Employee dashboard and profile

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| EMP-001 | GET | `/employee/dashboard` | Retrieve employee dashboard |
| EMP-002 | GET | `/employee/profile` | Retrieve own employee profile |
| EMP-003 | PATCH | `/employee/profile` | Update permitted personal information |
| EMP-004 | GET | `/employee/documents` | List own employee documents |
| EMP-005 | POST | `/employee/documents` | Upload an employee document |

### 8.2 Attendance

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| EMP-006 | GET | `/employee/attendance` | Retrieve own attendance history |
| EMP-007 | GET | `/employee/attendance/today` | Retrieve today's attendance |
| EMP-008 | POST | `/employee/attendance/check-in` | Record attendance check-in |
| EMP-009 | POST | `/employee/attendance/check-out` | Record attendance check-out |
| EMP-010 | POST | `/employee/attendance/:attendanceId/adjustment-requests` | Request attendance correction |

### 8.3 Leave

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| EMP-011 | GET | `/employee/leave-requests` | Retrieve own leave requests |
| EMP-012 | POST | `/employee/leave-requests` | Submit leave request |
| EMP-013 | GET | `/employee/leave-requests/:leaveRequestId` | Retrieve own leave request |
| EMP-014 | POST | `/employee/leave-requests/:leaveRequestId/cancel` | Request or perform cancellation according to policy |
| EMP-015 | GET | `/employee/leave-balances` | Retrieve own leave balances |
| EMP-016 | GET | `/employee/leave-types` | Retrieve available leave types |

### 8.4 Schedule and holidays

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| EMP-017 | GET | `/employee/schedule` | Retrieve own schedule |
| EMP-018 | GET | `/employee/holidays` | Retrieve applicable holidays |

### 8.5 Payroll

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| EMP-019 | GET | `/employee/payroll` | Retrieve own payroll history |
| EMP-020 | GET | `/employee/payslips` | List own payslips |
| EMP-021 | GET | `/employee/payslips/:payslipId` | Retrieve own payslip details |

### 8.6 Account and security

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| EMP-022 | GET | `/employee/account` | Retrieve own account information |
| EMP-023 | PATCH | `/employee/account` | Update permitted account information |
| EMP-024 | PATCH | `/employee/account/change-password` | Change own password |

**Architecture notes:**

- Employees must only access their own resources through self-service endpoints.
- Employee identity must be derived from the authenticated account.
- Clients must not choose arbitrary employee IDs to access private records.
- The backend must validate employee ownership and organization context.
- Employees cannot use self-service endpoints to change protected employment, payroll, or permission information.

---

## 9. Shared Notifications and Files APIs

**Owner:** Shared Application Services

**Purpose:** Provide reusable notification and file management capabilities to authorized modules.

### 9.1 Notifications

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| SHARED-001 | GET | `/shared/notifications` | Retrieve notifications for authenticated account |
| SHARED-002 | GET | `/shared/notifications/:notificationId` | Retrieve notification details |
| SHARED-003 | PATCH | `/shared/notifications/:notificationId/read` | Mark notification as read |
| SHARED-004 | POST | `/shared/notifications/read-all` | Mark permitted notifications as read |

### 9.2 Files

| ID | Method | Proposed path | Purpose |
|---|---|---|---|
| SHARED-005 | POST | `/shared/files` | Upload a file |
| SHARED-006 | GET | `/shared/files/:fileId` | Retrieve permitted file metadata or content |
| SHARED-007 | DELETE | `/shared/files/:fileId` | Delete or deactivate a permitted file |
| SHARED-008 | GET | `/shared/files/:fileId/download` | Download an authorized file |

**Architecture notes:**

- Shared services do not mean unrestricted access to every organization's files or notifications.
- File access must be authorized against the owning module and resource.
- File metadata must preserve ownership and tenant scope.
- Notification access must be limited to the intended recipient.
- File storage and notification delivery may use external providers, but backend authorization remains mandatory.

---

## 10. Endpoint Specification Template

Every endpoint must have its own detailed specification before approval.

### Endpoint ID: XXX-000

**Endpoint name:** TBD

**Module owner:** TBD

**Method:** GET / POST / PATCH / PUT / DELETE

**Path:** TBD

**Purpose:** TBD

**Actor:** TBD

**Authentication:** Public / Platform / Organization / Employee self-service

**Required permission:** TBD

**Tenant scope:** Platform / Organization / Own Employee / Shared

**Resource ownership checks:**
- TBD

**Request schema:**
- Path parameters:
- Query parameters:
- Request body:

**Response schema:**
- Success response:
- List/pagination response, if applicable:

**Validation rules:**
- TBD

**Business rules:**
- TBD

**Side effects:**
- Database changes:
- Notifications:
- Audit events:
- Background jobs:
- External services:

**Idempotency:** Required / Not required / TBD

**Rate limit:** TBD

**Possible errors:**
- TBD

**OpenAPI documentation:** TBD

**Status:** Proposed

**Decision notes:** TBD

---

## 11. Endpoint Status Definitions

Use the following statuses to track endpoint specifications.

| Status | Meaning |
|---|---|
| Proposed | Identified as a possible endpoint |
| Under Review | Being reviewed for architecture and business rules |
| Approved | Endpoint specification has been reviewed and accepted |
| Deferred | Intentionally postponed |
| Rejected | Endpoint is not required or has been replaced |
| Implemented | Approved endpoint has been implemented |
| Verified | Implementation has been reviewed against its specification |

An endpoint must not move to Implemented unless its specification is approved.

---

## 12. API Design Rules

All endpoint specifications must follow:

- `05-api/api-standards.md`
- `02-identity-and-access/authentication.md`
- `02-identity-and-access/authorization-model.md`
- `03-multi-tenancy/tenant-isolation.md`
- `04-database/relationships-and-constraints.md`

Additional rules:

1. Do not create duplicate endpoints for the same business responsibility without a documented reason.
2. Keep platform and organization authentication contexts separate.
3. Use employee self-service endpoints for employee-owned operations.
4. Use organization administration endpoints for organization-controlled operations.
5. Do not expose database collection structures directly as API contracts.
6. Do not allow frontend clients to bypass backend business rules.
7. Do not expose internal implementation details unnecessarily.
8. Keep route naming and response formats consistent.
9. Document important side effects.
10. Review endpoint security before implementation.

---

## 13. Review and Approval Workflow

Each endpoint should follow this process:

1. Identify the business requirement.
2. Identify the responsible module.
3. Confirm whether an endpoint is actually needed.
4. Define its actor and authentication context.
5. Define permissions and tenant scope.
6. Define request and response schemas.
7. Define validation and business rules.
8. Identify side effects and error cases.
9. Review security and idempotency requirements.
10. Approve the endpoint specification.
11. Implement the endpoint.
12. Verify implementation against the specification.
13. Update OpenAPI documentation.

---

## 14. Open Architecture Decisions

The following items remain open:

- Final endpoint list for each module.
- Final API route names.
- Whether some proposed endpoints should be combined or separated.
- Employee onboarding and invitation workflow details.
- Role and permission management operations.
- Organization lifecycle operations.
- Attendance check-in and check-out business contracts.
- Leave approval and cancellation workflows.
- Payroll processing and finalization workflows.
- File upload and download authorization.
- Notification delivery and read-state behavior.
- API pagination and response schema details.
- Which operations require idempotency.
- Which operations require background processing.

These decisions must be resolved through domain modeling and endpoint specification review.

---

## 15. Approval Criteria

This catalogue can be considered ready for approval when:

- Required API operations have been identified.
- Each endpoint has a responsible module.
- Authentication contexts are clear.
- Actors and permissions are documented.
- Tenant scopes are defined.
- Request and response schemas are reviewed.
- Validation and business rules are documented.
- Side effects and errors are identified.
- Duplicate or unnecessary endpoints are removed.
- Endpoint specifications are consistent with the approved architecture.

**Final Status:** Draft — endpoint inventory only; detailed specifications and approval are pending.

**Implementation restriction:** Do not implement endpoints from this placeholder catalogue.
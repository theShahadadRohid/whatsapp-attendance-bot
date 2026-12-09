# Module Boundaries and Dependencies

**Status:** Draft — pending architecture review  
**Version:** 1.0  
**Document:** System Architecture — Module Boundaries and Dependencies

## 1. Purpose

This document defines the responsibilities, ownership boundaries, communication rules, and dependencies of the major modules in Lead Bangladesh Workforce SaaS.

Its purpose is to ensure that:

- Every business capability has a clear owner.
- Modules do not duplicate business responsibilities.
- One module cannot improperly manipulate another module's data.
- Communication between modules follows explicit contracts.
- Authorization and organization isolation are enforced consistently.
- Future development does not create unnecessary dependencies.

## 2. Architectural Structure

The application is logically divided into four areas:

1. Platform
2. Organization
3. Employee
4. Shared Application Services

These are logical module boundaries. They do not automatically require separate servers, deployments, or databases.

The initial architecture may use a modular backend application, provided that module boundaries are enforced in its code and data-access design.

## 3. Module Ownership Rules

### 3.1 Platform

Platform owns SaaS-level business operations.

Responsibilities:
- Organization lifecycle management.
- Plans and subscriptions.
- Billing and payments.
- Platform user administration.
- Platform roles and permissions.
- Global configuration.
- Platform support operations.
- Platform-level audit and monitoring.

Platform does not own an organization's daily workforce operations.

### 3.2 Organization

Organization owns organization-level workforce administration and business rules.

Responsibilities:
- Organization profile and settings.
- Employee creation and onboarding.
- Employee administration.
- Departments and designations.
- Organization roles and permissions.
- Work locations and arrangements.
- Schedule and holiday administration.
- Attendance policies and attendance administration.
- Leave policies and approvals.
- Payroll configuration and processing.
- Employee document administration.
- Organization reports and audit.

### 3.3 Employee

Employee owns the employee-facing self-service experience.

Responsibilities:
- Employee dashboard.
- Personal profile viewing and permitted editing.
- Attendance check-in and check-out experience.
- Leave applications.
- Schedule and holiday viewing.
- Payslip viewing.
- Personal document access.
- Requests and applications.
- Employee notifications and announcements.
- Personal account and security settings.

Employee modules must not independently modify organization-controlled policies or administrative records.

### 3.4 Shared Application Services

Shared services own reusable technical capabilities.

Responsibilities:
- Authentication mechanisms.
- Authorization enforcement.
- Tenant context resolution.
- Tenant-scoped data access.
- Email delivery.
- Notification delivery infrastructure.
- File storage integration.
- Audit logging infrastructure.
- Background processing.
- Application configuration and validation standards.

Shared services must not take ownership of business workflows belonging to Platform, Organization, or Employee.

## 4. Capability Ownership Matrix

| Capability | Business owner | User-facing area |
|---|---|---|
| SaaS organization lifecycle | Platform | Platform |
| Plans and subscriptions | Platform | Platform |
| Billing and payments | Platform | Platform |
| Employee creation | Organization | Organization |
| Employee onboarding | Organization | Organization |
| Employee administration | Organization | Organization |
| Employee personal profile | Organization | Employee |
| Employee profile self-service | Organization | Employee |
| Departments and designations | Organization | Organization |
| Organization access and permissions | Organization | Organization |
| Attendance policies | Organization | Organization |
| Attendance business rules and records | Organization | Employee / Organization |
| Attendance check-in and check-out | Organization | Employee |
| Attendance review and correction | Organization | Employee / Organization |
| Leave policies and balances | Organization | Employee / Organization |
| Leave application | Organization | Employee |
| Leave approval | Organization | Organization |
| Schedule creation and assignment | Organization | Organization |
| Schedule viewing | Organization | Employee |
| Payroll configuration and processing | Organization | Organization |
| Payslip access | Organization | Employee |
| Employee document administration | Organization | Organization |
| Employee document access | Organization | Employee |
| Authentication mechanisms | Shared Services | All authorized areas |
| Authorization enforcement | Shared Services | All protected operations |
| Tenant isolation | Shared Services | All organization operations |
| Email and file delivery | Shared Services | All authorized areas |

The business owner is responsible for the underlying business rules and data. The user-facing area provides the appropriate interface for using that capability.

## 5. Data Ownership Boundaries

Each module must have clear ownership of its business data.

### 5.1 Platform-Owned Data

Examples:
- Platform users.
- Platform roles and permissions.
- Organization registration records.
- Organization lifecycle status.
- Subscription plans.
- Organization subscriptions.
- Billing records.
- Platform configuration.
- Platform audit records.

### 5.2 Organization-Owned Data

Examples:
- Organization profile and settings.
- Employee records.
- Employment information.
- Departments and designations.
- Organization roles and permissions.
- Work locations.
- Employee work arrangements.
- Schedules and holidays.
- Attendance policies and records.
- Leave policies, applications, and balances.
- Payroll records.
- Employee documents.
- Organization announcements.
- Organization audit records.

### 5.3 Employee-Owned Data

The Employee area does not create a second independent copy of organization-owned business records.

It provides employee-facing access to permitted information and operations.

Examples:
- Employee profile self-service preferences.
- Profile update requests.
- Leave applications submitted by the employee.
- Attendance correction requests.
- Employee notification preferences.
- Employee-specific account settings.

Where an employee submits an application or request, the Organization area remains responsible for the corresponding business record and its approval workflow.

### 5.4 Shared-Service Data

Examples:
- Authentication sessions or tokens.
- Identity and account security records.
- Email delivery records.
- Notification delivery records.
- File storage metadata.
- Audit infrastructure records.
- Background job records.

Shared services may store technical metadata, but they must not become the owner of unrelated business records.

## 6. Module Communication Rules

Modules may communicate through explicit internal service interfaces, API contracts, or defined events.

The communication mechanism may vary by implementation, but ownership and authorization rules must remain consistent.

### 6.1 Allowed Communication

Examples:

- Employee requests attendance check-in; the attendance business capability validates and processes it.
- Employee submits a leave application; the Organization leave capability applies its policies and records the application.
- Employee requests a payslip; the Organization payroll capability provides the permitted payslip data.
- Organization creates an employee; shared identity services support account creation and authentication.
- Platform changes an organization's subscription; Organization capabilities receive the relevant entitlement or status information.
- Organization publishes an announcement; shared notification services deliver it to the intended employees.

### 6.2 Restricted Communication

Modules must not:

- Directly modify another module's owned records.
- Bypass the owning module's business rules.
- Access another organization's records without authorization.
- Trust organization identifiers supplied by the client without server-side verification.
- Treat frontend visibility as proof of permission.
- Depend on another module's internal database implementation.

### 6.3 Direct Database Access

A module may access its own persistence through its designated data-access layer.

When another module needs its data, it must use an approved contract.

Direct database manipulation across module ownership boundaries is prohibited unless an explicit architecture decision approves a specific exception.

## 7. Module Dependencies

### 7.1 Platform Dependencies

Platform may depend on:

- Shared authentication.
- Shared authorization.
- Shared audit logging.
- Shared notification delivery.
- Shared background processing.
- Shared configuration.

Platform must not depend on Employee self-service workflows to perform SaaS-level operations.

### 7.2 Organization Dependencies

Organization may depend on:

- Shared authentication and identity.
- Shared authorization.
- Shared tenant context and data access.
- Shared file storage.
- Shared email and notification delivery.
- Shared audit logging.
- Shared background processing.

Organization may use Platform-owned subscription and entitlement information through an explicit contract.

Organization must not directly modify Platform-owned subscription or billing records.

### 7.3 Employee Dependencies

Employee may depend on:

- Shared authentication.
- Shared authorization.
- Shared tenant context.
- Organization-owned employee and workforce capabilities.
- Shared file access.
- Shared notification delivery.

Employee must not directly modify Organization-owned administrative records.

### 7.4 Shared Services Dependencies

Shared services must remain reusable and independent of unrelated business workflows.

For example:
- Authentication must not contain leave approval rules.
- File storage must not decide whether an employee is eligible for a leave.
- Notification delivery must not independently approve attendance corrections.
- Tenant context must not grant permissions simply because an organization has been identified.

## 8. Authorization Requirements

Every protected operation must be authorized by the backend.

Authorization must consider:

- Authenticated account.
- Account status.
- Access context.
- Organization membership or account-to-organization association.
- Assigned role and permissions.
- Requested resource ownership.
- Resource-specific restrictions.

### 8.1 Platform Authorization

Platform users must have valid platform-level access.

Platform permissions do not automatically grant unrestricted access to organization business data.

Exceptional support or administrative access must be explicitly authorized and audited.

### 8.2 Organization Authorization

Organization users must be authorized within the organization they are accessing.

The backend must validate organization scope for every organization-owned resource.

### 8.3 Employee Authorization

Employees may access only their own permitted records and operations.

An employee must not access another employee's private information simply by changing an identifier in a request.

## 9. Organization and Account Isolation

The system follows the confirmed account access decision:

- Each organization requires a separate employee login account.
- An employee working for multiple organizations must use separate accounts and credentials for each organization.
- An account must not switch between organizations.
- Organization access must be established and validated by the backend.
- Organization-owned records must remain isolated from other organizations.

The exact database relationships between accounts, employees, and organizations will be finalized in the Identity Model and Multi-Tenancy documents.

## 10. Important Business Workflow Boundaries

### 10.1 Employee Creation

- Organization owns employee creation.
- Shared identity services support account creation.
- Shared email services deliver invitations.
- Employee provides the self-service experience after activation.

### 10.2 Attendance

- Employee provides the check-in and check-out interface.
- Organization owns attendance policies and business records.
- Backend attendance processing validates and records operations.
- Shared location or geolocation integrations may support verification.

### 10.3 Leave

- Employee submits leave applications.
- Organization owns leave policies, balances, and approval decisions.
- Shared notification services communicate application updates.

### 10.4 Payroll

- Organization owns payroll configuration and processing.
- Employee can access only permitted salary and payslip information.
- Shared file storage may store generated payslip documents.

### 10.5 Subscription

- Platform owns subscription and entitlement management.
- Organization consumes its current entitlement information.
- Employee access may be restricted when the organization's subscription or lifecycle status requires it.

## 11. Events and Commands

Modules may expose commands and publish events to communicate important business changes.

Examples of commands:

| Command | Owning module |
|---|---|
| Create organization | Platform |
| Activate organization | Platform |
| Create employee | Organization |
| Activate employee account | Shared identity capability, initiated through onboarding |
| Assign employee department | Organization |
| Configure attendance policy | Organization |
| Submit attendance check-in | Organization attendance capability |
| Submit leave application | Organization leave capability, initiated by Employee |
| Approve leave | Organization |
| Process payroll | Organization |
| Publish announcement | Organization |

Examples of events:

| Event | Publishing owner |
|---|---|
| OrganizationCreated | Platform |
| OrganizationSuspended | Platform |
| SubscriptionChanged | Platform |
| EmployeeCreated | Organization |
| EmployeeActivated | Organization |
| EmployeeStatusChanged | Organization |
| AttendanceRecorded | Organization |
| LeaveApplicationSubmitted | Organization |
| LeaveApplicationApproved | Organization |
| PayrollProcessed | Organization |
| AnnouncementPublished | Organization |

Events communicate that something happened. They do not automatically grant permission to access the underlying data.

Event delivery, retry, and consistency requirements will be defined in the relevant workflow and shared-services documents.

## 12. Explicitly Excluded Responsibilities

| Module | Must not own |
|---|---|
| Platform | Daily attendance, leave approvals, and employee payroll operations |
| Organization | SaaS plan definitions, platform billing, and platform administration |
| Employee | Organization policy configuration and administrative approval authority by default |
| Authentication | Business workflow decisions |
| Authorization | Ownership of business records |
| Tenant context | Business permissions merely from identifying a tenant |
| File storage | Document business approval or access decisions |
| Notification delivery | Business decisions such as approving leave |

## 13. Future Module Requirements

Future modules must:

- Declare a clear business owner.
- Define the data they own.
- Define their public interfaces.
- Document allowed dependencies.
- Declare their authorization requirements.
- Respect organization isolation.
- Avoid direct manipulation of unrelated module data.

New modules must be reviewed against these boundaries before implementation.

## 14. Open Architecture Decisions

The following details require separate architecture decisions:

- Exact account, employee, and organization database relationships.
- Internal module and service interface design.
- API and event schemas.
- Database collection ownership and transaction boundaries.
- Permission inheritance and delegation.
- Subscription entitlement enforcement.
- Event delivery and consistency guarantees.
- Background job ownership and failure handling.

These details must not be treated as finalized by this document.

## 15. Approval Criteria

This document can be approved when:

- Every major module has a clear business owner.
- Data ownership is defined.
- Allowed and prohibited dependencies are documented.
- Module communication rules are understood.
- Authorization responsibilities are clear.
- Tenant isolation requirements are established.
- Important workflows have unambiguous ownership.
- Unresolved technical decisions are recorded for later design.
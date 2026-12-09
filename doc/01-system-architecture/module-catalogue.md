# Module Catalogue

**Status:** Draft — pending architecture review  
**Version:** 1.0  
**Document:** System Architecture — Module Catalogue

## 1. Purpose

This document defines the major modules and submodules of Lead Bangladesh Workforce SaaS.

It establishes:

- The complete high-level module inventory.
- The responsibilities of each module.
- The separation between Platform, Organization, Employee, and Shared Services.
- The ownership of business capabilities.
- The distinction between initial modules and future extensions.

Detailed module dependencies, database structures, API contracts, and implementation details are defined in their respective architecture documents.

## 2. System Module Structure

The system is divided into four primary areas:

1. Platform Modules
2. Organization Modules
3. Employee Modules
4. Shared Application Services

Each area has its own responsibilities and must follow the boundaries defined in the system architecture.

# 3. Platform Modules

Platform modules manage and operate the SaaS product itself.

## 3.1 Platform Authentication and Access

Responsible for authenticating and authorizing platform-level users.

Submodules:
- Platform login and logout.
- Platform account management.
- Platform password and security management.
- Platform role and permission assignment.
- Platform access restrictions.

## 3.2 Platform Dashboard

Provides an overview of the SaaS platform.

Submodules:
- Organization statistics.
- Subscription statistics.
- Platform activity overview.
- System health overview.
- Important platform alerts.

## 3.3 Organization Lifecycle Management

Responsible for managing organizations using the SaaS.

Submodules:
- Organization registration and creation.
- Organization profile administration.
- Organization activation and suspension.
- Organization status management.
- Organization archival and lifecycle operations.

## 3.4 Plans and Subscriptions

Responsible for defining available SaaS plans and managing organization subscriptions.

Submodules:
- Plan management.
- Plan features and limits.
- Subscription creation and assignment.
- Subscription renewal and expiration.
- Subscription status management.
- Feature entitlement management.

## 3.5 Billing and Payments

Responsible for SaaS-level billing operations.

Submodules:
- Billing records.
- Invoices.
- Payment records.
- Payment status tracking.
- Payment provider integration.
- Billing history.

## 3.6 Platform Users, Roles, and Permissions

Responsible for managing users who administer or support the SaaS platform.

Submodules:
- Platform user management.
- Platform roles.
- Platform permissions.
- Role assignment.
- Platform access policies.

## 3.7 Platform Configuration

Responsible for global SaaS configuration.

Submodules:
- Global application settings.
- Default system configuration.
- Platform feature configuration.
- Global notification settings.
- Platform-wide operational settings.

## 3.8 Support Operations

Responsible for platform-level customer support.

Submodules:
- Support requests.
- Organization support history.
- Support activity tracking.
- Authorized troubleshooting operations.
- Support access auditing.

## 3.9 Platform Audit and Monitoring

Responsible for monitoring and auditing platform-level activities.

Submodules:
- Platform activity logs.
- Administrative audit records.
- Organization lifecycle audit records.
- System monitoring.
- Operational alerts.

# 4. Organization Modules

Organization modules manage the workforce and business operations of an individual organization.

All organization modules operate within their authorized organization context.

## 4.1 Organization Profile and Settings

Responsible for organization-specific information and configuration.

Submodules:
- Organization profile.
- Organization contact information.
- Organization branding.
- Organization preferences.
- Organization timezone and locale.
- Organization-specific settings.

## 4.2 Employee Creation and Onboarding

Responsible for creating employee records and establishing their initial access.

Submodules:
- Employee creation.
- Employee code generation and assignment.
- Employee account creation.
- Employee profile initialization.
- Employment information setup.
- Department and designation assignment.
- Manager assignment.
- Work arrangement and location assignment.
- Employee invitation and account activation.
- Onboarding status tracking.

## 4.3 Employee Administration

Responsible for managing existing employee records and employment information.

Submodules:
- Employee directory.
- Employee profile administration.
- Employment information management.
- Employee status management.
- Employee transfers and changes.
- Employee suspension and termination.
- Employee archival.
- Employee history.

## 4.4 Departments and Designations

Responsible for managing the organization's internal structure.

Submodules:
- Department management.
- Designation management.
- Department hierarchy.
- Department assignments.
- Designation assignments.
- Organizational reporting structure.

## 4.5 Organization Access and Permissions

Responsible for controlling organization-level access.

Submodules:
- Organization login account administration.
- Organization roles.
- Organization permissions.
- Role assignment.
- Permission assignment.
- Manager and moderator access.
- Access delegation.
- Organization access restrictions.

Each organization requires a separate login account for its employees. An employee working for multiple organizations must use separate accounts and credentials for each organization.

## 4.6 Locations and Work Arrangements

Responsible for defining approved work locations and employee work arrangements.

Submodules:
- Office location management.
- Remote work location management.
- Location coordinates and geofences.
- Office and remote work arrangements.
- Employee location assignments.
- Location-based attendance configuration.

Initial work arrangements:
- Office.
- Remote.

## 4.7 Schedules and Holidays

Responsible for managing organizational working schedules.

Submodules:
- Working days.
- Office working hours.
- Employee schedules.
- Shift management, if enabled.
- Schedule assignments.
- Holiday management.
- Weekly days off.
- Schedule change history.

## 4.8 Attendance Policies and Administration

Responsible for configuring and administering attendance operations.

Submodules:
- Attendance policy configuration.
- Check-in and check-out rules.
- Location verification rules.
- Late attendance rules.
- Early departure rules.
- Attendance corrections.
- Attendance review and approval.
- Attendance records administration.
- Attendance reports.

## 4.9 Leave Policies and Approvals

Responsible for managing organization leave policies and employee leave requests.

Submodules:
- Leave type management.
- Leave policy configuration.
- Leave balance rules.
- Leave application review.
- Leave approval and rejection.
- Leave cancellation management.
- Leave history.
- Leave reports.

## 4.10 Payroll Configuration and Administration

Responsible for organization-level payroll operations.

Submodules:
- Salary structure configuration.
- Employee salary information.
- Payroll period configuration.
- Payroll processing.
- Salary adjustments.
- Allowances and deductions.
- Payroll review and approval.
- Payslip generation.
- Payroll history and reports.

## 4.11 Documents and Announcements

Responsible for administering organization-wide and employee-related information.

Submodules:
- Organization document management.
- Employee document administration.
- Document categories.
- Document access permissions.
- Announcements.
- Announcement publishing.
- Announcement audience management.

## 4.12 Organization Reports and Audit

Responsible for organization-level reporting and administrative audit records.

Submodules:
- Employee reports.
- Attendance reports.
- Leave reports.
- Payroll reports.
- Workforce reports.
- Organization activity logs.
- Administrative audit history.

# 5. Employee Modules

Employee modules provide employees with access to their own workforce information and permitted self-service operations.

## 5.1 Employee Dashboard

Provides an overview of the employee's important workforce information.

Submodules:
- Welcome and profile summary.
- Today's attendance status.
- Attendance summary.
- Leave summary.
- Upcoming schedules and holidays.
- Latest payslip information.
- Notifications and announcements.
- Pending employee actions.
- Quick actions.

## 5.2 My Profile

Allows employees to view and manage permitted personal information.

Submodules:
- Personal information.
- Profile photo.
- Contact information.
- Emergency contact information.
- Employment information viewing.
- Department and designation viewing.
- Manager information viewing.

Organization-controlled employment information cannot be independently changed by employees.

## 5.3 Attendance

Provides employee-facing attendance operations.

Submodules:
- Check-in.
- Check-out.
- Location verification.
- Today's attendance details.
- Attendance history.
- Attendance calendar.
- Attendance summaries.
- Attendance correction requests.
- Attendance review status.

## 5.4 Leave Management

Allows employees to manage their own leave requests.

Submodules:
- Leave balance viewing.
- Leave application.
- Leave application history.
- Application status tracking.
- Leave cancellation requests.
- Leave calendar.
- Leave policy information.

## 5.5 Schedule and Holidays

Provides employees with access to their assigned schedules.

Submodules:
- Personal work schedule.
- Working days and hours.
- Upcoming shifts, if enabled.
- Weekly days off.
- Holiday calendar.
- Schedule change notifications.

## 5.6 Payroll and Payslips

Allows employees to view their permitted salary information.

Submodules:
- Salary information viewing.
- Payslip access.
- Payroll history.
- Payment information.
- Salary breakdown.
- Available payroll documents.

## 5.7 My Documents

Provides employees with access to their permitted documents.

Submodules:
- Personal document list.
- Employment documents.
- Payslip documents.
- Document viewing and downloading.
- Document status information.

## 5.8 Requests and Applications

Provides a common employee-facing area for supported requests.

Submodules:
- Profile update requests.
- Attendance correction requests.
- Employment-related requests.
- Document requests.
- Other organization-enabled requests.
- Request history and status tracking.

## 5.9 Notifications and Announcements

Provides employees with relevant organization communications.

Submodules:
- Personal notifications.
- Organization announcements.
- Attendance notifications.
- Leave notifications.
- Payroll notifications.
- Notification history.
- Read and unread status.

## 5.10 Account and Security

Allows employees to manage their own login account security.

Submodules:
- Account information.
- Password changes.
- Password reset.
- Active session management, if supported.
- Login security.
- Account access status.

# 6. Shared Application Services

Shared services provide common technical capabilities used by multiple application areas.

They do not replace the business ownership of Platform, Organization, or Employee modules.

## 6.1 Identity and Authentication

Responsible for shared account identity and authentication mechanisms.

Submodules:
- Account identity management.
- Login authentication.
- Password hashing and verification.
- Token or session management.
- Password reset mechanisms.
- Account activation.
- Authentication security.

Platform accounts and organization-specific employee accounts must follow their respective access boundaries.

## 6.2 Authorization and Policy Evaluation

Responsible for evaluating whether an authenticated actor can perform an operation.

Submodules:
- Role-based access control.
- Permission evaluation.
- Resource-level authorization.
- Organization-scoped authorization.
- Policy enforcement.
- Access denial handling.

## 6.3 Tenant Context and Data Access

Responsible for resolving and enforcing organization context.

Submodules:
- Organization context resolution.
- Tenant-scoped database access.
- Organization ownership validation.
- Tenant isolation enforcement.
- Cross-tenant access prevention.

## 6.4 Email and Notification Delivery

Responsible for delivering application communications.

Submodules:
- Email provider integration.
- Email templates.
- Invitation emails.
- Password reset emails.
- Notification delivery.
- Delivery status tracking.
- Retry handling.

## 6.5 File Storage

Responsible for managing file storage integrations.

Submodules:
- File upload.
- File retrieval.
- File deletion.
- Image storage.
- Document storage.
- File validation.
- Access-controlled file delivery.

## 6.6 Audit Logging

Provides common audit recording capabilities.

Submodules:
- Actor identification.
- Action recording.
- Resource identification.
- Organization context recording.
- Timestamp recording.
- Audit event retrieval.

Business modules remain responsible for deciding which actions require audit events.

## 6.7 Background Processing

Responsible for executing asynchronous application tasks.

Submodules:
- Scheduled jobs.
- Email processing.
- Notification processing.
- Automated attendance processing.
- Payroll-related background tasks.
- Retry and failure handling.

## 6.8 Application Foundations

Provides common application-level technical standards and utilities.

Submodules:
- Configuration management.
- Input validation standards.
- Error handling standards.
- API response conventions.
- Logging conventions.
- Shared types and contracts.
- Common utilities.

# 7. Future Extension Modules

The following capabilities are potential future extensions and are not part of the initial implementation scope unless explicitly approved.

## Organization and Employee Extensions

- Employee performance management.
- Training and development.
- Asset management.
- Expense management.
- Employee feedback and surveys.
- Recruitment and applicant tracking.
- Advanced workforce analytics.
- Additional HR management capabilities.

Future extensions must follow the established module ownership, authorization, and tenant-isolation rules.

# 8. Module Ownership Principles

The following rules define which area owns each major business capability.

| Capability | Owner |
|---|---|
| SaaS organization lifecycle | Platform |
| Plans and subscriptions | Platform |
| Platform users and access | Platform |
| Employee creation and onboarding | Organization |
| Employee administration | Organization |
| Departments and designations | Organization |
| Organization roles and permissions | Organization |
| Attendance policy configuration | Organization |
| Attendance check-in and check-out experience | Employee |
| Attendance business rules and records | Organization |
| Leave application experience | Employee |
| Leave policies and approval administration | Organization |
| Schedule administration | Organization |
| Schedule viewing | Employee |
| Payroll processing | Organization |
| Payslip viewing | Employee |
| Employee document administration | Organization |
| Employee document access | Employee |
| Authentication mechanisms | Shared Services |
| Authorization enforcement | Shared Services |
| Tenant isolation | Shared Services |
| Email and file delivery infrastructure | Shared Services |

Shared services enforce technical capabilities. They do not take ownership of the business workflows listed above.

# 9. Module Availability

- Modules may be enabled or disabled according to platform entitlements and organization configuration.
- Disabled modules must not expose unauthorized operations.
- The backend must enforce module availability.
- Hiding a module in the frontend is not sufficient access control.
- Module availability must not weaken tenant isolation or authorization.

# 10. Architecture Constraints

- Each module must have a clearly defined responsibility.
- Business logic must remain with its owning module.
- Modules must communicate through defined interfaces and contracts.
- Shared services must not become a location for unrelated business logic.
- Organization modules must enforce organization context.
- Employee operations must be restricted to the authenticated employee's permitted records.
- Platform and organization authorization must remain separate.
- Database and API designs must respect module ownership.
- Future extensions must not compromise existing module boundaries.

# 11. Open Decisions

The following details will be finalized in later architecture documents:

- Exact module-to-module dependencies.
- Internal submodule boundaries.
- Account, employee, and organization data relationships.
- Role and permission structures.
- Database collection ownership.
- API contracts and communication patterns.
- Module-level feature entitlement rules.
- Background job ownership and execution strategy.

# 12. Approval Criteria

This document can be approved when:

- All initial system modules are identified.
- Each module has a clear business responsibility.
- Platform, Organization, Employee, and Shared Services are separated.
- Feature ownership is unambiguous.
- Future extensions are distinguished from initial scope.
- Open technical decisions are documented for later resolution.
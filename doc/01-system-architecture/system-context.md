# System Context

**Status:** Draft  
**Version:** 1.0  
**Document:** System Architecture — System Context

## 1. Purpose

This document defines the high-level system context of the Lead Bangladesh Workforce SaaS.

It establishes:

- The system's primary actors.
- The major logical areas of the application.
- The responsibilities and boundaries of each area.
- How the major areas interact.
- External systems and infrastructure dependencies.
- The security and tenant-isolation principles that apply across the system.

This document describes the target architecture independently of the existing backend and frontend implementations.

## 2. System Overview

Lead Bangladesh Workforce SaaS is a multi-tenant workforce management platform.

It provides workforce management capabilities to multiple organizations through a shared application infrastructure.

The system consists of four primary application areas:

1. **Platform:** Manages the SaaS product, organizations, subscriptions, platform users, and global administration.
2. **Organization:** Manages an organization's workforce, employees, policies, operations, and administrative settings.
3. **Employee:** Provides employees with self-service access to their personal workforce information and permitted operations.
4. **Shared Services:** Provides common application capabilities used across the platform, organization, and employee areas.

The system also depends on persistence infrastructure and external service providers.

## 3. System Actors

### 3.1 Platform Actors

- Platform Owner
- Platform Administrators
- Platform Support Staff
- Other platform-authorized users

These actors manage the SaaS product and its organizations.

### 3.2 Organization Actors

- Organization Owner
- Organization Administrators
- HR Administrators
- Managers
- Moderators
- Other organization-authorized users

These actors manage workforce operations within their authorized organization.

Their capabilities depend on organization membership, assigned roles, and permissions.

### 3.3 Employee Actors

- Employees accessing the employee portal.
- Employees performing permitted self-service operations.

Employees can only access information and perform operations authorized for their account and organization.

### 3.4 External Systems

Potential external systems include:

- Email delivery providers.
- File and image storage providers.
- Payment gateways (if subscriptions or payments are enabled).
- Maps and geolocation services.
- Other third-party integrations introduced in the future.

External systems are integration dependencies, not owners of the application's business rules.

## 4. Logical System Architecture

The system is organized into five logical layers.

### Layer 1 — Platform Capabilities

Responsible for managing and operating the SaaS product.

Examples:

- Platform administration.
- Organization lifecycle management.
- Subscription and plan management.
- Platform users and access control.
- Global configuration.
- Platform-level analytics.
- Support and monitoring.

### Layer 2 — Organization Capabilities

Responsible for managing each organization's workforce and operations.

Examples:

- Organization profile and settings.
- Employee creation and onboarding.
- Employee management.
- Departments and designations.
- Organization memberships and permissions.
- Locations and work arrangements.
- Attendance policies.
- Schedules and holidays.
- Leave policies and approvals.
- Payroll configuration and administration.
- Organization reports and announcements.

### Layer 3 — Employee Self-Service Capabilities

Responsible for employee-facing workforce operations.

Examples:

- Employee dashboard.
- Personal profile.
- Attendance check-in and check-out.
- Leave applications.
- Schedule and holiday viewing.
- Payslip viewing.
- Document access.
- Requests and applications.
- Notifications and announcements.
- Account and security settings.

### Layer 4 — Shared Application Services

Provides common capabilities used by multiple application areas.

Examples:

- Authentication.
- Authorization.
- Account and identity management.
- Tenant context resolution.
- Tenant-scoped data access.
- File storage integration.
- Email and notification delivery.
- Audit logging.
- Background jobs.
- Validation and error handling.
- Shared configuration.

Shared services must enforce the security requirements of the calling operation. They must not become a way to bypass module ownership, authorization, or tenant isolation.

### Layer 5 — Persistence and External Infrastructure

Contains the infrastructure that supports application execution.

Examples:

- MongoDB database.
- File and image storage.
- Email delivery infrastructure.
- Background job infrastructure.
- Application hosting.
- Logging and monitoring infrastructure.
- External APIs and integrations.

This layer stores and processes application data but does not independently determine business permissions or business rules.

## 5. High-Level System Context Diagram

```mermaid
flowchart TB
    PO[Platform Owner / Admin]
    OA[Organization Owner / Admin]
    HR[HR / Managers / Moderators]
    E[Employee]

    subgraph SaaS[Lead Bangladesh Workforce SaaS]
        P[Platform Capabilities]
        O[Organization Capabilities]
        EMP[Employee Self-Service]
        S[Shared Application Services]
        DB[(Persistence Layer)]

        P <--> S
        O <--> S
        EMP <--> S

        P <--> O
        O <--> EMP

        S <--> DB
    end

    EMAIL[Email Provider]
    FILES[File Storage]
    PAYMENT[Payment Provider]
    GEO[Geolocation Services]

    PO --> P
    OA --> O
    HR --> O
    E --> EMP

    S <--> EMAIL
    S <--> FILES
    S <--> PAYMENT
    S <--> GEO
```

The diagram represents logical relationships, not direct unrestricted access between modules. All interactions must follow the defined module contracts, authorization rules, and tenant context.

## 6. System Responsibility Boundaries

### 6.1 Platform Boundary

The Platform area owns SaaS-level operations.

It does not directly manage an organization's daily workforce operations.

For example:

- Platform administrators manage organization lifecycle.
- Organization administrators manage employees.
- Platform-level access does not automatically grant unrestricted access to organization data.

Any exceptional platform access to tenant data must follow explicit authorization and auditing rules.

### 6.2 Organization Boundary

The Organization area owns organization-specific workforce administration.

It is responsible for:

- Creating and onboarding employees.
- Managing employee records and employment relationships.
- Assigning roles and permissions.
- Configuring workforce policies.
- Managing organization operations.

Organization data must remain isolated from other organizations.

### 6.3 Employee Boundary

The Employee area owns employee-facing self-service experiences.

It allows employees to:

- View their own permitted information.
- Submit requests and applications.
- Perform permitted attendance operations.
- Access their documents and payslips.
- Manage permitted account and profile settings.

Employees cannot independently change organization policies, administrative configurations, or other employees' records unless separately authorized.

### 6.4 Shared Services Boundary

Shared services provide reusable technical capabilities.

They must not:

- Own unrelated organization business workflows.
- Bypass module authorization.
- Trust organization identifiers supplied by clients without validation.
- Allow cross-organization data access.
- Replace the business rules owned by Platform or Organization modules.

## 7. Major System Interactions

### 7.1 Platform and Organization

Platform capabilities manage the SaaS-level organization lifecycle.

Organization capabilities manage the internal operations of an individual tenant.

Examples:

- Platform creates or activates an organization.
- Platform manages the organization's subscription.
- Organization administrators configure their workforce.
- Platform-level suspension may restrict organization access according to defined lifecycle rules.

### 7.2 Organization and Employee

Organization capabilities establish and administer employee relationships.

Employee capabilities provide self-service access to those relationships.

Examples:

- Organization administrators create employee accounts and profiles.
- Employees activate their accounts.
- Organization administrators configure attendance policies.
- Employees perform attendance operations.
- Employees submit leave applications.
- Authorized organization users review and approve leave applications.

### 7.3 Application Areas and Shared Services

All application areas use shared services through defined interfaces.

Examples:

- Authentication establishes the authenticated account.
- Authorization checks the actor's permissions.
- Tenant context identifies the authorized organization.
- File storage handles document and image operations.
- Audit logging records important activities.

## 8. Security and Trust Boundaries

The following principles apply across the system:

1. Authentication identifies the account making a request.
2. Authorization determines whether the account can perform the requested operation.
3. Tenant context determines which organization the operation belongs to.
4. Tenant-owned records must be accessed within the authorized organization scope.
5. The backend is authoritative for permissions, tenant isolation, and business rules.
6. Client-side route protection is not a substitute for backend authorization.
7. External providers must not receive unnecessary sensitive application data.
8. Important administrative and workforce operations must be auditable.

Platform-level and organization-level authorization contexts must remain distinguishable.

## 9. System Scope

### Included in the Initial System

- Multi-tenant organization management.
- Employee accounts and profiles.
- Workforce administration.
- Attendance management.
- Leave management.
- Schedule and holiday management.
- Payroll configuration and employee payslip access.
- Documents and announcements.
- Role and permission management.
- Notifications and account security.

Individual modules may be enabled or disabled according to product capabilities and organization configuration.

### Future Extensions

Potential future capabilities include:

- Employee performance management.
- Training and development.
- Asset management.
- Expense management.
- Advanced analytics.
- Additional third-party integrations.

These extensions must follow the same architecture and security boundaries.

## 10. Architecture Constraints

The target system must follow these constraints:

- The application is multi-tenant from its foundation.
- Platform, Organization, Employee, and Shared Services have distinct responsibilities.
- Business logic belongs to the module that owns the relevant business capability.
- Shared technical services are reusable but cannot bypass authorization.
- Every tenant-owned resource must have enforceable organization scope.
- Backend authorization is mandatory for protected operations.
- Database relationships must preserve historical workforce records.
- Existing business functionality and historical data must be considered during migration.
- Architecture must support future modules without requiring a complete redesign.

## 11. Open Decisions

The following decisions require further architecture documents and must not be assumed finalized here:

- Exact account, employee, and organization membership relationships.
- Whether and how one account can participate in multiple organization contexts.
- Platform and organization role inheritance and delegation.
- Employee account suspension and employment termination behavior.
- Final database collection structure.
- API communication contracts.
- Background processing and notification delivery strategy.
- Subscription enforcement and feature entitlement rules.

These decisions will be documented in their respective architecture documents.

## 12. Approval Criteria

This document can be approved when:

- All primary actors are identified.
- The responsibilities of Platform, Organization, Employee, and Shared Services are clear.
- System boundaries are understood.
- Major interactions are documented.
- Security and tenant-isolation principles are established.
- Unresolved decisions are explicitly recorded rather than silently assumed.

## Account and Organization Access Rule

Each organization requires a separate login account for its employees.

- One login account belongs to exactly one organization.
- An employee working for multiple organizations must have a separate login account for each organization.
- Each account is authenticated and authorized independently.
- Organization data and access permissions remain isolated.
- A single account cannot switch between organizations.

This is a core identity and multi-tenancy architecture decision.
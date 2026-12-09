# Frontend Architecture

**Status:** Draft

## 1. Purpose

This document defines the frontend architecture for the Lead Bangladesh Workforce SaaS.

It establishes how the Platform, Organization, and Employee application experiences are structured, how users authenticate and navigate the system, how frontend components communicate with backend APIs, and how frontend security and maintainability are handled.

The frontend must support the multi-tenant architecture while keeping the Platform, Organization, and Employee experiences clearly separated.

This document defines architectural standards and responsibilities. Detailed page designs, component specifications, route lists, and implementation decisions will be documented separately.

## 2. Frontend Architecture Principles

The frontend must follow these principles:

1. **Clear application boundaries:** Platform, Organization, and Employee experiences must have separate responsibilities.
2. **Separate authentication contexts:** Platform and Organization authentication must remain separate.
3. **Tenant awareness:** Organization experiences must operate within the organization associated with the authenticated account.
4. **Backend authority:** The backend is responsible for authentication, authorization, tenant isolation, and business-rule enforcement.
5. **Reusable components:** Common UI elements should be reusable without mixing unrelated domain responsibilities.
6. **Consistent user experience:** Shared design standards must be followed across all application experiences.
7. **Maintainability:** Features should be organized by domain and responsibility.
8. **Type safety:** API communication, forms, and application data should use appropriate TypeScript types.
9. **Accessibility:** Interfaces should be usable through different input methods and assistive technologies.
10. **Progressive development:** The frontend should be developed module by module without preventing future Platform and Organization capabilities.

## 3. Application Experiences

The system has three main application experiences.

### 3.1 Platform Application

The Platform Application is used by the SaaS owner and authorized platform administrators.

Its responsibilities include:

- Platform login and account management.
- Platform dashboard.
- Organization management.
- Organization activation and suspension.
- Subscription and plan management.
- Platform user and permission management.
- Platform configuration.
- Support and operational management.
- Platform audit and monitoring interfaces.

The Platform Application must use Platform Authentication.

A Platform account must not automatically receive access to Organization or Employee application data.

### 3.2 Organization Application

The Organization Application is used by organization owners, administrators, HR personnel, managers, and other authorized organization users.

Its responsibilities include:

- Organization dashboard.
- Organization profile and settings.
- Employee creation and onboarding.
- Employee administration.
- Department and designation management.
- Work location management.
- Work schedules and holidays.
- Attendance management.
- Leave management.
- Payroll management.
- Documents and announcements.
- Reports and organization-level audit information.
- Organization account and security settings.

The Organization Application must use Organization Authentication.

Each Organization account belongs to exactly one organization.

An authenticated Organization account must not switch between organizations.

### 3.3 Employee Experience

The Employee Experience provides self-service functionality to employees.

Its responsibilities include:

- Employee dashboard.
- Employee profile.
- Attendance check-in and check-out.
- Attendance history.
- Leave applications and history.
- Assigned schedules and holidays.
- Payroll information and payslips.
- Employee documents.
- Requests and applications.
- Notifications and announcements.
- Account and security settings.

**Important:** Employee Experience is not a separate authentication system.

Employees authenticate using their Organization account, which is associated with their Employee Profile.

The frontend determines which Employee Experience features to display based on the authenticated account, its linked Employee Profile, and the permissions returned by the backend.

An employee must only access their own employee information unless additional permissions have been explicitly granted.

### 3.4 Application Experience Relationship

The three experiences share the same overall product but have different access contexts.

| Experience | Authentication | Data scope |
|---|---|---|
| Platform | Platform Authentication | Platform-level data and authorized operations |
| Organization | Organization Authentication | The authenticated account's organization |
| Employee | Organization Authentication | The linked employee's permitted data |

The Employee Experience is a functional area within the Organization application, not an independent tenant or authentication context.

## 4. Frontend Application Structure

The frontend architecture must support three application experiences.

There are two possible structural approaches:

**Option A: One frontend application**

- One frontend project.
- Separate Platform, Organization, and Employee route groups.
- Shared UI components and application services.
- Separate authentication handling for Platform and Organization.

**Option B: Multiple frontend applications**

- Separate Platform frontend.
- Separate Organization frontend.
- Employee Experience included in the Organization frontend or provided through a dedicated frontend.
- Shared packages for UI components, types, and utilities where appropriate.

The final choice is open.

Regardless of the approach, the following boundaries are required:

- Platform features must not be mixed into Organization feature modules.
- Organization administration must not be mixed into Employee self-service modules.
- Shared components must not contain domain-specific authorization assumptions.
- Authentication contexts must remain separate.
- The same backend security requirements must apply regardless of frontend structure.

## 5. Frontend Module Organization

Frontend code should be organized primarily by application experience and domain feature.

A proposed logical structure is:

```text
src/
├── platform/
│   ├── api/
│   ├── components/
│   ├── features/
│   ├── layouts/
│   ├── pages/
│   └── routes/
│
├── organization/
│   ├── api/
│   ├── components/
│   ├── features/
│   │   ├── employees/
│   │   ├── departments/
│   │   ├── attendance/
│   │   ├── leave/
│   │   ├── schedules/
│   │   ├── payroll/
│   │   └── settings/
│   ├── layouts/
│   ├── pages/
│   └── routes/
│
├── employee/
│   ├── api/
│   ├── components/
│   ├── features/
│   │   ├── dashboard/
│   │   ├── profile/
│   │   ├── attendance/
│   │   ├── leave/
│   │   ├── schedule/
│   │   ├── payroll/
│   │   └── documents/
│   ├── layouts/
│   ├── pages/
│   └── routes/
│
├── shared/
│   ├── api/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   ├── utils/
│   └── validation/
│
├── assets/
├── styles/
└── app/
    ├── providers/
    ├── router/
    └── configuration/
```

This is a proposed logical structure, not a final directory requirement.

The actual structure may be adjusted based on the selected application approach and existing codebase.

### 5.1 Feature Module Responsibilities

Each domain feature should organize its own relevant code, such as:

- API functions.
- Type definitions.
- Pages and components.
- Form schemas and validation.
- Feature-specific hooks.
- Feature-specific utilities.

Features should not directly depend on unrelated feature internals.

For example, the Attendance feature should not directly modify Payroll feature state. Cross-feature operations should use clearly defined application services or backend APIs.

## 6. Shared UI Components

Shared UI components provide consistent visual and interaction patterns across application experiences.

Examples include:

- Buttons.
- Inputs.
- Select fields.
- Checkboxes and radio buttons.
- Dialogs and confirmation modals.
- Dropdown menus.
- Tables.
- Pagination.
- Cards.
- Badges.
- Tabs.
- Tooltips.
- Loading indicators.
- Empty states.
- Error states.
- Notifications and toast messages.
- Date and time pickers.
- File upload controls.

Shared components should focus on presentation and reusable interaction behavior.

They should not independently determine whether a user is authorized to perform a business operation.

### 6.1 Domain-Specific Components

Domain-specific components belong to their respective feature modules.

Examples:

| Domain | Component examples |
|---|---|
| Employees | Employee form, employee profile card, employee status indicator |
| Attendance | Check-in button, attendance timeline, attendance status |
| Leave | Leave application form, leave balance display, approval panel |
| Payroll | Salary breakdown, payslip preview, payroll summary |
| Schedules | Weekly schedule, shift assignment interface |
| Organization | Organization profile form, organization settings |
| Platform | Organization status management, subscription overview |

A domain-specific component may use shared UI components but should remain within its domain boundary.

### 6.2 Component Design Rules

- Prefer reusable components when multiple features need the same behavior.
- Avoid creating abstractions for components used only once without a clear future need.
- Keep business logic out of generic UI components.
- Keep components reasonably focused on one responsibility.
- Use consistent component properties and naming.
- Support loading, disabled, error, and empty states where applicable.

## 7. Routing and Route Ownership

Routes must be organized according to application experience and domain ownership.

Proposed route namespaces:

| Application | Proposed route prefix |
|---|---|
| Platform | `/platform` |
| Organization | `/organization` |
| Employee | `/employee` |

Login and account activation routes may be provided separately or under their respective application namespaces.

The exact public URL structure remains open.

### 7.1 Route Ownership

- Platform routes belong to the Platform application.
- Organization administration routes belong to the Organization application.
- Employee self-service routes belong to the Employee experience.
- Shared authentication and utility routes belong to shared application infrastructure where appropriate.

A route must have a clear owner.

### 7.2 Route Guards

The frontend should provide route guards for:

**Authentication guard**
- Checks whether the required authentication context is available.
- Redirects unauthenticated users to the appropriate login page.

**Application-context guard**
- Prevents a Platform account from entering Organization application routes through an incompatible authentication context.
- Prevents an Organization account from accessing Platform routes through organization authentication.

**Permission guard**
- Checks whether the authenticated user has the required permission before displaying a protected page.

**Employee-profile guard**
- Ensures Employee Experience routes have an appropriate linked Employee Profile.

**Account-status handling**
- Handles suspended, disabled, or otherwise restricted accounts according to backend responses.

### 7.3 Route Guard Limitations

Frontend route guards improve navigation and usability.

They are not security boundaries.

Every protected API operation must independently verify:

- Authentication.
- Authorization.
- Organization scope.
- Resource ownership.
- Relevant business rules.

A user must not gain access simply by manually entering a URL or modifying frontend state.

## 8. Authentication and Active Context

Authentication must reflect the separate Platform and Organization identity model.

### 8.1 Platform Authentication

The Platform application uses Platform Authentication.

The frontend must maintain a Platform authentication context containing the necessary authenticated account and session information.

Platform authentication must not be treated as Organization authentication.

### 8.2 Organization Authentication

The Organization application uses Organization Authentication.

The authenticated account belongs to exactly one organization.

The backend must establish the organization context from the authenticated account.

The frontend may display organization information returned by the backend, but it must not establish or change the user's tenant access.

### 8.3 Employee Context

Employee self-service uses the authenticated Organization account.

The backend provides the linked Employee Profile and relevant permissions.

If an organization account is not linked to an employee profile, the Employee Experience must not be available to that account.

### 8.4 Active Context Rules

- Platform and Organization contexts must be separate.
- The frontend must not silently convert one context into another.
- An Organization account cannot select or switch to another organization.
- A person working for multiple organizations must use separate organization accounts.
- A Platform administrator who is also an employee must use separate Platform and Organization accounts.
- Signing out from one authentication context must not accidentally leave an invalid session in another context.

### 8.5 Session Handling

The frontend must follow the backend authentication design.

Proposed standards:

- Use secure HTTPS communication.
- Store refresh credentials in appropriately configured Secure, HttpOnly cookies.
- Keep short-lived access credentials in application memory where applicable.
- Do not store authentication tokens in localStorage or sessionStorage.
- Handle access-token expiration and refresh behavior consistently.
- Clear relevant application state when signing out.
- Handle expired, revoked, suspended, and disabled sessions.
- Avoid exposing sensitive authentication information in logs or error messages.

Final token and cookie implementation details are governed by the Authentication document.

## 9. Permission-Aware Navigation and Actions

The frontend should display navigation items, pages, buttons, and actions according to the permissions provided by the backend.

Examples:

- An employee without attendance correction permission should not see an attendance correction action.
- An organization user without employee-management permission should not see employee administration actions.
- A user without payroll access should not see restricted payroll information.
- A platform user without organization-management permission should not see organization-management operations.

### 9.1 Permission Handling

The frontend should use consistent permission identifiers rather than relying only on role names.

For example:

```text
employee.view
employee.create
employee.update
employee.deactivate

attendance.view
attendance.check_in
attendance.check_out
attendance.correct

leave.view
leave.apply
leave.approve

payroll.view
payroll.manage
```

These are illustrative examples, not an approved permission catalogue.

The final permission identifiers must align with the Authorization Model and Permission Matrix.

### 9.2 Permission-Aware UI Rules

- Navigation visibility must follow the authenticated user's effective permissions.
- Buttons and actions must follow the same permission rules.
- Disabled and hidden states should be used consistently.
- Sensitive information must not be displayed simply because it exists in frontend data.
- Permissions must not be assumed from a role name alone.
- The frontend must handle permission changes and expired sessions appropriately.

**Important:** Hiding a button does not prevent unauthorized API access. The backend must enforce the actual permission on every protected operation.

## 10. API Client and Error Handling

The frontend must communicate with the backend through a consistent API client layer.

### 10.1 API Client Responsibilities

The API client should handle:

- Base URL configuration.
- Request and response processing.
- Authentication credentials.
- Appropriate request headers.
- Request timeout handling.
- Access-token refresh where applicable.
- Standard error processing.
- Request cancellation when needed.
- Consistent response typing.

Feature modules should use the shared API client rather than implementing independent authentication and networking logic.

### 10.2 API Organization

API functions should be organized according to domain ownership.

Examples:

```text
platform/
  api/
    organizations.api.ts
    subscriptions.api.ts

organization/
  api/
    employees.api.ts
    attendance.api.ts
    leave.api.ts
    payroll.api.ts

employee/
  api/
    profile.api.ts
    attendance.api.ts
    leave.api.ts
    payroll.api.ts
```

This is an organizational example. The final implementation may share API functions where the same backend endpoint is appropriate for multiple experiences.

### 10.3 Error Handling

The frontend should consistently handle:

| HTTP status | Expected frontend handling |
|---|---|
| 400 | Display validation or request errors |
| 401 | Handle authentication failure or expired session |
| 403 | Display access-denied state |
| 404 | Display not-found state |
| 409 | Display conflict or duplicate-operation feedback |
| 422 | Display applicable validation or business-rule errors |
| 429 | Display rate-limit feedback |
| 500 | Display a general server error |
| Network failure | Display connection or retry guidance |

Actual status codes must follow the approved API Standards.

The frontend should not expose internal server errors, stack traces, or sensitive backend information.

### 10.4 Error Presentation

Use consistent error presentation:

- Field-level validation messages for forms.
- Page-level error states for failed page loading.
- Toast messages for appropriate action feedback.
- Confirmation dialogs for destructive actions.
- Retry options for recoverable failures.

## 11. Server State and Local State

The frontend must distinguish between server-managed data and temporary UI state.

### 11.1 Server State

Server state is data owned and managed by the backend.

Examples:

- Employees.
- Attendance records.
- Leave requests.
- Payroll records.
- Organization settings.
- User permissions.
- Notifications.

Server state should be managed through a consistent data-fetching and caching approach.

A server-state library such as TanStack Query may be considered.

### 11.2 Local UI State

Local state represents temporary interface behavior.

Examples:

- Open or closed dialogs.
- Selected tabs.
- Expanded navigation sections.
- Form input before submission.
- Table column visibility.
- Temporary filters.
- Current UI selections.

Local state should remain close to the components or features that own it.

### 11.3 State Management Rules

- Do not duplicate backend-owned data unnecessarily in global client state.
- Use server-state caching for backend data.
- Invalidate or update relevant cached data after successful mutations.
- Avoid inconsistent copies of the same data across multiple stores.
- Keep authentication state separate from ordinary feature state.
- Clear sensitive cached data when the corresponding authentication context ends.
- Never treat cached permissions as final authorization.

The exact state-management libraries and conventions remain open.

## 12. Forms and Validation

Forms must follow consistent standards across all application experiences.

### 12.1 Form Responsibilities

Forms should handle:

- Input collection.
- Required fields.
- Field formatting.
- Client-side validation.
- Validation feedback.
- Submission state.
- Success and failure feedback.
- Preventing accidental duplicate submissions where appropriate.

### 12.2 Validation Rules

Validation should exist at two levels:

**Frontend validation**
- Provides immediate user feedback.
- Checks basic field requirements.
- Improves usability.
- Prevents obviously invalid submissions.

**Backend validation**
- Is authoritative.
- Validates all incoming data.
- Enforces business rules.
- Checks permissions and tenant ownership.
- Rejects invalid or unauthorized operations.

Frontend validation must never replace backend validation.

### 12.3 Form Design Standards

- Use consistent field labels and descriptions.
- Display errors close to the relevant fields.
- Clearly indicate required fields.
- Preserve appropriate form input after recoverable errors.
- Show loading and submission states.
- Prevent duplicate submissions where appropriate.
- Confirm destructive operations.
- Use accessible field labels and error associations.

## 13. File Uploads

File uploads must follow the backend's file-management and security requirements.

Examples include:

- Employee profile photos.
- Employee documents.
- Organization documents.
- Leave supporting documents.
- Payroll documents.
- Other authorized attachments.

### 13.1 Upload Responsibilities

The frontend should:

- Provide appropriate file selection controls.
- Display allowed file types and size limits.
- Validate basic file properties before submission.
- Show upload progress where supported.
- Handle upload errors.
- Provide a preview where appropriate.
- Support cancellation where technically possible.
- Display uploaded files according to permissions.

### 13.2 File Security

The frontend must not be trusted to enforce file security.

The backend must validate:

- File type and actual content.
- File size.
- Upload permissions.
- Organization ownership.
- Access permissions.
- Storage references.
- Relevant file-processing rules.

Private documents must not become publicly accessible merely because their URLs are available in frontend data.

## 14. Design Tokens and Visual Standards

The application should maintain a consistent design system.

Design tokens should define shared visual values, including:

- Primary and secondary colors.
- Background and surface colors.
- Text colors.
- Border colors.
- Typography.
- Font sizes and weights.
- Spacing.
- Border radius.
- Shadows.
- Breakpoints.
- Z-index layers.
- Transition and animation values.

### 14.1 Visual Consistency

The Platform, Organization, and Employee experiences should share a consistent visual language.

However, they may use different layouts depending on their responsibilities.

For example:

- Platform may use an administration-focused dashboard layout.
- Organization may use a management-focused sidebar layout.
- Employee may use a simpler self-service layout.

Differences in layout must not result in inconsistent interaction patterns or unrelated design systems.

### 14.2 Responsive Design

The frontend should support:

- Desktop.
- Laptop.
- Tablet.
- Mobile devices.

Employee self-service should receive particular attention for mobile usability because employees may use attendance, leave, and profile features from mobile devices.

Organization administration interfaces should remain usable on smaller screens, even when some complex management tasks are optimized for desktop.

## 15. Accessibility

Accessibility must be considered throughout frontend development.

The frontend should follow applicable WCAG accessibility guidance.

Minimum standards include:

- Semantic HTML.
- Keyboard-accessible navigation.
- Visible focus indicators.
- Appropriate color contrast.
- Labels for form controls.
- Accessible error messages.
- Appropriate alternative text for meaningful images.
- Correct heading hierarchy.
- Accessible dialogs and menus.
- Avoiding color as the only way to communicate status.

Accessibility should be included during component and page development rather than postponed until the end.

## 16. Loading, Empty, and Error States

Every data-driven page should account for its major UI states.

### Loading state

Display an appropriate loading indicator while data is being retrieved.

### Empty state

Explain when no records exist and provide a relevant next action when appropriate.

### Error state

Explain when data cannot be retrieved or an operation fails.

### Permission-denied state

Display an appropriate access-denied message when the backend or application determines that the user lacks permission.

### Not-found state

Display a useful message when a requested resource does not exist or cannot be accessed.

These states should be consistent across application experiences.

## 17. Build and Deployment Strategy

The frontend deployment architecture must support the selected application structure.

Potential deployment approaches:

**Single frontend deployment**
- One frontend build.
- Platform, Organization, and Employee route groups.
- Shared application infrastructure.
- Separate route and authentication contexts.

**Multiple frontend deployments**
- Separate Platform and Organization frontend deployments.
- Employee Experience included in the Organization frontend or deployed separately if justified.
- Shared backend API.
- Shared packages where appropriate.

The final deployment strategy must consider:

- Development complexity.
- Hosting cost.
- Configuration effort.
- Domain and subdomain management.
- Authentication cookie and CORS requirements.
- Environment management.
- Build and release processes.
- Maintainability.
- Future scalability.

### 17.1 Environment Configuration

Frontend configuration should support separate environments, such as:

- Development.
- Staging.
- Production.

Environment-specific values may include:

- Backend API base URL.
- Public application URLs.
- Feature flags where appropriate.
- Public integration configuration.

Secrets and private credentials must never be included in frontend build variables.

### 17.2 Build and Release Standards

- Production builds must be reproducible.
- Type checking should run as part of the build or CI process.
- Linting and automated checks should be included as the project matures.
- Environment configuration must be validated.
- Deployment should use a controlled release process.
- Rollback procedures should be considered.
- Platform and Organization releases should remain coordinated when they share incompatible API dependencies.

### 17.3 Frontend and Backend Compatibility

The frontend must follow the approved API contracts.

Backend changes that affect frontend behavior should be coordinated through API documentation and versioning standards.

The frontend must not depend on undocumented backend implementation details.

## 18. Security Requirements

The frontend must follow the system security architecture.

Required principles:

- No trust in frontend-only permission checks.
- No trust in client-supplied organization identifiers.
- No sensitive secrets in frontend code.
- Secure authentication and session handling.
- Safe rendering of user-provided content.
- Appropriate handling of private files.
- No unnecessary exposure of personal or payroll information.
- Appropriate protection against cross-site scripting and cross-site request forgery.
- Avoid logging passwords, tokens, or sensitive personal data.
- Clear sensitive application state after logout or account-context changes.

The backend remains responsible for enforcing all security-sensitive operations.

## 19. Development and Testing Standards

Frontend development should follow a consistent process.

### Development standards

- Use TypeScript for application code.
- Define types for API requests and responses.
- Keep domain features separated.
- Reuse approved shared components.
- Follow consistent naming conventions.
- Avoid unnecessary abstractions.
- Keep API communication separate from presentation logic.
- Handle loading, empty, and error states.
- Avoid weakening security to simplify UI implementation.

### Testing considerations

The frontend should eventually support:

- Component tests.
- Form validation tests.
- Route and authentication tests.
- Permission-aware UI tests.
- API integration tests.
- Critical user workflow tests.
- Responsive layout checks.
- Accessibility checks.

Testing coverage and tooling will be defined in the implementation standards.

## 20. Development Sequence

The agreed development sequence is:

1. **Employee Experience:** Build the employee-facing functionality and complete Employee Dashboard.
2. **Organization Application:** Build organization administration and management functionality.
3. **Platform Application:** Build platform-level administration and management functionality.

This sequence determines implementation priority, not architectural ownership.

All three application experiences must still follow the same approved system architecture, identity model, tenant-isolation rules, API standards, and authorization model.

The frontend structure must not make later Organization or Platform development unnecessarily difficult.

## 21. Open Architecture Decisions

The following decisions remain open:

| ID | Decision | Status |
|---|---|---|
| FE-001 | One frontend application or multiple frontend applications | Open |
| FE-002 | Final frontend framework and version | Open |
| FE-003 | Final route and domain-module structure | Open |
| FE-004 | Routing library and route-guard implementation | Open |
| FE-005 | Server-state management library | Open |
| FE-006 | Local and global state-management approach | Open |
| FE-007 | API client library and implementation | Open |
| FE-008 | Authentication storage and refresh implementation details | Governed by Authentication document |
| FE-009 | Shared component and design-system strategy | Open |
| FE-010 | Form management and validation libraries | Open |
| FE-011 | File upload and progress-handling implementation | Open |
| FE-012 | Frontend hosting and deployment architecture | Open |
| FE-013 | Domain and subdomain strategy | Open |
| FE-014 | Frontend testing tools and coverage requirements | Open |
| FE-015 | Accessibility compliance target | Open |

These decisions should be finalized before the corresponding implementation begins.

## 22. Related Architecture Documents

This document must remain consistent with:

- `00-foundation/architecture-charter.md`
- `01-system-architecture/system-context.md`
- `01-system-architecture/module-catalogue.md`
- `01-system-architecture/module-boundaries-and-dependencies.md`
- `02-identity-and-access/identity-model.md`
- `02-identity-and-access/authentication.md`
- `02-identity-and-access/authorization-model.md`
- `02-identity-and-access/permission-matrix-template.md`
- `03-multi-tenancy/tenant-isolation.md`
- `05-api/api-standards.md`
- `05-api/api-catalogue.md`
- `06-workflows/workflow-catalogue.md`
- `09-security-and-operations/security-baseline.md`
- `09-security-and-operations/operations-and-deployment.md`

## 23. Approval Criteria

This document may be approved when:

- Platform, Organization, and Employee experiences are clearly separated.
- Employee authentication and account relationships match the Identity Model.
- Route ownership and application-context boundaries are understood.
- Frontend and backend authorization responsibilities are clearly separated.
- API communication and state-management standards are defined.
- Forms, validation, and file uploads have clear responsibilities.
- Design consistency and accessibility requirements are established.
- Deployment options and unresolved decisions are documented.
- The document is consistent with the rest of the architecture package.

**Final Status:** Draft — Under Review
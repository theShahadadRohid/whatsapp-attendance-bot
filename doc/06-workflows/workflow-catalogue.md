# Business Workflow Catalogue

**Status:** Draft — workflow specifications not yet approved

## 1. Purpose

This document maintains the central inventory of business workflows for the Lead Bangladesh Workforce SaaS.

A business workflow describes how an operation moves through the system, from initiation to completion.

It identifies:

- Who initiates the operation.
- Which actors participate.
- What conditions must be satisfied.
- Which steps must be completed.
- What states the operation can have.
- Which permissions are required.
- Which database changes must occur.
- Which notifications must be sent.
- Which audit events must be recorded.
- How failures and interruptions are handled.
- How historical information is preserved.

The workflow catalogue connects business requirements with:

- System modules.
- Database entities and relationships.
- Authorization rules.
- API endpoint specifications.
- Frontend user journeys.
- Background processing and notifications.

**Important:** Listing a workflow here does not mean its business rules or implementation are approved.

No workflow should be implemented solely because it appears in this catalogue.

---

## 2. Workflow Design Principles

All workflows must follow these principles.

### 2.1 Clear ownership

Every workflow must have one primary responsible module.

Other modules may participate, but ownership of business rules and data must remain clear.

### 2.2 Backend enforcement

The backend must enforce workflow rules.

The frontend may display available actions and workflow states, but it must never be trusted to authorize an operation.

### 2.3 Permission validation

Every workflow action must verify:

- Authenticated actor.
- Authentication context.
- Required permission.
- Organization context, where applicable.
- Resource ownership.
- Current workflow state.
- Business conditions.

### 2.4 Controlled state transitions

A workflow must only allow documented state transitions.

For example, an approved leave request must not be treated as a pending request again without an explicitly permitted correction or reopening process.

### 2.5 Historical preservation

Important workflow actions must preserve the information needed to understand what happened.

Examples:

- Who approved a leave request.
- When an employee was terminated.
- Which attendance correction was applied.
- Which salary information was used for finalized payroll.
- Why an organization was suspended.

### 2.6 Reliable operations

Workflows involving multiple database changes must define how consistency is maintained.

The system must identify which operations require a database transaction, which can happen asynchronously, and how partial failures are handled.

---

## 3. Workflow Catalogue

The initial workflow inventory is organized into Platform, Organization, Employee, and Shared Services domains.

| ID | Workflow | Primary owner | Main actors | Status |
|---|---|---|---|---|
| WF-001 | Organization creation and activation | Platform | Platform administrator | Proposed |
| WF-002 | Employee onboarding and invitation activation | Organization | Organization administrator, employee | Proposed |
| WF-003 | Employee deactivation and termination | Organization | Authorized organization administrator | Proposed |
| WF-004 | Attendance check-in and check-out | Organization | Employee | Proposed |
| WF-005 | Attendance review and correction | Organization | Employee, authorized reviewer | Proposed |
| WF-006 | Leave application and submission | Organization | Employee | Proposed |
| WF-007 | Leave approval and rejection | Organization | Authorized reviewer | Proposed |
| WF-008 | Leave cancellation | Organization | Employee, authorized reviewer | Proposed |
| WF-009 | Schedule assignment and changes | Organization | Authorized administrator | Proposed |
| WF-010 | Payroll preparation | Organization | Payroll administrator | Proposed |
| WF-011 | Payroll approval and publication | Organization | Authorized approver | Proposed |
| WF-012 | Payroll correction | Organization | Authorized payroll administrator | Proposed |
| WF-013 | Document upload and access | Shared Services / Organization | Authorized users | Proposed |
| WF-014 | Document archival | Shared Services / Organization | Authorized administrator | Proposed |
| WF-015 | Organization suspension and reactivation | Platform | Platform administrator | Proposed |
| WF-016 | Subscription lifecycle | Platform | Platform administrator, organization administrator | Proposed |

The catalogue may be expanded when additional business requirements are identified.

---

## 4. Workflow Specification Requirements

Every workflow must have a complete specification before implementation.

| Field | Description |
|---|---|
| Workflow ID | Unique workflow identifier |
| Workflow name | Clear business operation name |
| Owner module | Module responsible for the workflow |
| Purpose | Business objective |
| Actors | Users or system processes involved |
| Preconditions | Conditions that must be satisfied before starting |
| Trigger | Event or action that starts the workflow |
| Main flow | Normal sequence of operations |
| Alternative flows | Other valid execution paths |
| State machine | Available states and permitted transitions |
| Permissions | Required permissions for each action |
| Tenant scope | Platform, Organization, or Shared |
| Transactional boundaries | Operations that must succeed or fail together |
| Notifications | Messages sent to relevant actors |
| Audit events | Important actions that must be recorded |
| Failure handling | Behavior when an operation fails |
| Historical behavior | Information that must be retained |
| Related entities | Database entities involved |
| Related APIs | API endpoints supporting the workflow |
| Status | Current workflow specification status |

---

# 5. Platform Workflows

## WF-001: Organization Creation and Activation

**Owner:** Platform Module

**Purpose:** Create a new organization and make it available for normal system operations.

**Potential actors:**
- Platform owner.
- Authorized platform administrator.
- System services.

**Preconditions:**
- Actor has permission to create organizations.
- Required organization information is valid.
- Organization identifier or slug is available.
- Required initial configuration can be established.

**Main flow to define:**
1. Platform administrator initiates organization creation.
2. System validates organization information.
3. System creates the organization record.
4. Initial organization configuration is established.
5. Initial organization administrator account is prepared or invited.
6. Organization activation conditions are evaluated.
7. Organization becomes available for authorized operations.

**State machine:** To be defined.

**Permissions:** Platform organization creation and activation permissions.

**Transactional boundaries:** Organization creation and required initial records must remain consistent. Invitation delivery may be handled separately.

**Notifications:** Initial administrator invitation and relevant platform notifications.

**Audit events:** Organization created, initial configuration established, organization activated.

**Failure handling:** Prevent incomplete organization creation from being treated as an active organization. Define recovery for failed invitation delivery.

**Historical behavior:** Preserve organization creation, activation, and configuration history.

**Status:** Proposed.

---

## WF-002: Employee Onboarding and Account Activation

**Owner:** Organization Module

**Purpose:** Create an Employee Profile, establish its associated Organization Account, and allow the employee to activate their account.

**Potential actors:**
- Organization administrator.
- Authorized HR user.
- Employee.
- Identity services.
- Notification services.

### Preconditions

- Organization is active.
- Actor has employee creation permission.
- Required employee information is valid.
- Employee code is available within the organization.
- Employee phone number is provided.
- Phone number is globally unique across all Employee Profiles.
- Required organization account information can be established.

### Main flow

1. Authorized organization user opens the employee onboarding interface.
2. User provides the employee's required information.
3. User may provide an employee code manually, or allow the system to generate one.
4. User provides the employee's required phone number.
5. User may provide an email address, but email is optional.
6. System validates the employee information.
7. System checks that the employee code is unique within the organization.
8. System checks that the phone number is globally unique across all Employee Profiles.
9. System creates the Employee Profile.
10. System creates the associated Organization Account.
11. System associates the Organization Account with the Employee Profile.
12. The account is assigned the Pending Activation status.
13. The employee receives account activation instructions through an approved delivery channel.
14. Employee verifies ownership of the registered phone number.
15. Employee sets an account password.
16. The Organization Account becomes Active.
17. Employee can log in using their phone number and password.
18. Employee can access the features permitted by their assigned permissions.

### Important architecture rules

**Employee identity and account:**

- Employee registration is not public self-registration.
- Employee accounts are created through organization onboarding.
- Each Employee Profile belongs to exactly one organization.
- Each Employee Profile is associated with exactly one Organization Account.
- An Organization Account may have zero or one associated Employee Profile, but an employee account must have exactly one.
- The Employee Profile and Organization Account must belong to the same organization.
- A person working for multiple organizations requires separate accounts and Employee Profiles.

**Login and contact information:**

- Employee phone number is required.
- Employee phone numbers must be globally unique across all Employee Profiles.
- Employee email is optional.
- Employees log in using phone number and password.
- Employee email is not the employee login identifier.
- Phone numbers must be stored in a normalized international format with a country code.
- Employee phone-number changes must follow the separate phone-update verification workflow.

**HR and administrative permissions:**

- HR and administrative users are also employees.
- They use their employee Organization Account and phone number to log in.
- They do not require a separate administrative login account under the current architecture.
- Their assigned permissions determine whether they can access the separate organization administration dashboard.
- Administrative permissions must be enforced by the backend.

### State management

Employee employment status and Organization Account status must be maintained separately.

For example:

| Employee employment status | Organization Account status |
|---|---|
| Pending | Pending Activation |
| Active | Active |

These are illustrative onboarding states, not a complete employment or account state machine.

An employee's employment status must not automatically be treated as the account activation status.

### Permissions

Required permissions may include:

- Employee creation.
- Employee profile management.
- Employee account onboarding.
- Invitation or activation management.
- Administrative role and permission assignment.

Employees must only be able to activate their own associated account.

### Transactional boundaries

The following operations must maintain database consistency:

- Employee Profile creation.
- Organization Account creation.
- Employee Profile and Organization Account association.
- Organization ownership validation.
- Required initial account state.

Employee Profile and Organization Account creation must not leave an incomplete or incorrectly associated account.

Phone-number uniqueness must be enforced at the database level to prevent concurrent onboarding requests from assigning the same phone number to multiple Employee Profiles.

Activation message delivery may happen asynchronously.

A delivery failure must not delete an otherwise successfully created Employee Profile or Organization Account.

### Notifications

- Employee receives account activation instructions.
- Onboarding administrator may receive confirmation that the employee record was created.
- Relevant administrators may be notified when activation succeeds or repeatedly fails, according to notification policy.

If an employee has an optional email address, it may also be used for appropriate account-related notifications.

### Audit events

Record important events, including:

- Employee onboarding initiated.
- Employee Profile created.
- Organization Account created.
- Account associated with Employee Profile.
- Activation instructions issued.
- Phone number verified.
- Account password established.
- Organization Account activated.
- Administrative permissions assigned or changed.

Audit records must not contain passwords, raw activation tokens, or OTP values.

### Failure handling

The workflow must define behavior for:

- Duplicate employee codes within the organization.
- Phone number already assigned to another Employee Profile anywhere in the SaaS.
- Invalid or missing required employee information.
- Invalid or duplicate account associations.
- Failed Employee Profile or Organization Account creation.
- Expired activation instructions or OTP.
- Incorrect or repeatedly submitted OTP.
- Activation message delivery failure.
- Employee attempting to activate another employee's account.
- Employee account activation attempted more than once.
- Invalid administrative permission assignment.

Replacement activation instructions must invalidate previously issued activation tokens or OTPs where applicable.

### Historical behavior

Preserve:

- Employee onboarding history.
- Employee Profile creation information.
- Account creation and association history.
- Activation attempts and successful activation.
- Phone verification events.
- Administrative permission assignment history.
- Relevant onboarding changes.

Historical attendance, leave, payroll, and employment information must remain associated with the correct Employee Profile.

### Related entities

- Organization.
- Employee Profile.
- Organization Account.
- Role Assignment.
- Invitation or Activation Record.
- Audit Log.
- Notification.

These are conceptual entities. This list does not require every item to become a separate database collection.

### Related API endpoints

To be mapped against the approved API catalogue.

### Related frontend screens

- Organization employee creation form.
- Employee onboarding confirmation.
- Employee account activation screen.
- Employee password setup screen.
- Employee login screen.
- Organization employee administration interface.
- Organization administration dashboard, subject to assigned permissions.

### Open decisions

- Exact activation delivery method and provider.
- OTP expiration, retry, and resend limits.
- Whether activation requires phone OTP only or an additional verification step.
- Exact employee code generation format.
- Whether optional employee email must be verified.
- Whether administrative permissions are assigned during onboarding or through a separate operation.
- Exact behavior when onboarding succeeds but activation delivery fails.

**Status:** Proposed.


## WF-003: Employee Deactivation and Termination

**Owner:** Organization Module

**Status:** Proposed

### 1. Purpose

Manage employee employment suspension, deactivation, and termination while preserving historical records and maintaining correct organization account access.

### 2. Actors

- Authorized organization administrator.
- Authorized HR user.
- Employee.
- Identity and authentication services.
- Notification services.

### 3. Preconditions

- Employee belongs to the authenticated organization.
- Actor has the required permission for the requested action.
- Employee's current employment status allows the requested transition.
- Required information for the action is provided.

### 4. Main Flow

1. Authorized user selects an employee.
2. System validates employee ownership and actor permissions.
3. User selects an employment action, such as suspension, termination, or deactivation.
4. User provides the effective date and required reason or supporting information.
5. System validates the requested status transition.
6. System updates the employee's employment status and records the effective date.
7. System evaluates the employee's Organization Account access according to the action.
8. Required account-access changes are applied.
9. Relevant notifications are generated.
10. The action is recorded in the employee's employment history and audit log.
11. Existing historical records are preserved.

### 5. Termination and Account Access

When an employee's employment is terminated:

- The employee's employment status becomes `Terminated`.
- Their associated Organization Account is immediately suspended.
- All active sessions for that Organization Account are revoked.
- The employee cannot log in to the organization account.
- The employee loses access to the employee dashboard and organization resources.
- Historical attendance, leave, payroll, documents, and employment records remain preserved.
- Termination does not delete the Organization Account or Employee Profile.

An authorized organization administrator may still access permitted historical employee records according to their permissions.

### 6. Employment Status and Account Status

Employment status and Organization Account status are separate.

**Employment status examples:**
- Pending
- Active
- On Leave
- Suspended
- Notice Period
- Terminated
- Archived

**Organization Account status examples:**
- Pending Activation
- Active
- Suspended
- Disabled

Changing employment status must not automatically change account status unless a defined business rule requires it.

Termination has a defined rule: it immediately suspends the Organization Account and revokes active sessions.

The account-access behavior for other employment status changes remains an open decision.

only Suspended and Terminated employment statuses automatically make the Organization Account inactive (Suspended).

### 7. Permissions

The system must enforce separate permissions for:

- Viewing employee employment information.
- Changing employment status.
- Suspending employment.
- Terminating employment.
- Reactivating employment, where permitted.
- Managing organization account access.

Only authorized users may perform these actions. Frontend visibility must not replace backend permission checks.

### 8. Transactional Boundaries

The following changes must remain consistent during termination:

- Employee employment status update.
- Organization Account suspension.
- Revocation of active sessions.
- Employment history record creation.
- Required audit event creation.

If a mandatory operation fails, the system must not leave the employee terminated while their account remains accessible.

Notification delivery may happen asynchronously and must not undo a successfully completed termination.

### 9. Notifications

Relevant notifications may be sent to:

- The affected employee.
- Relevant organization administrators.
- Relevant HR users.

Notification content and delivery channels must follow organization configuration and notification rules.

A notification delivery failure must not reverse the employment action.

### 10. Audit Events

The system should record events such as:

- Employee employment suspended.
- Employee employment reactivated.
- Employee employment terminated.
- Employee employment status changed.
- Organization Account suspended because of termination.
- Active sessions revoked.
- Employee record archived.

Audit records should include the actor, employee, organization, action, timestamp, effective date, and relevant reason where applicable.

### 11. Failure Handling

The system must prevent:

- Unauthorized employment status changes.
- Cross-organization employee modification.
- Invalid employment status transitions.
- Termination without required information.
- Termination that leaves account access active.
- Unauthorized account reactivation.
- Accidental deletion of historical employee records.

The system should handle repeated requests safely without creating duplicate history or audit events.

### 12. Historical Records

Termination or deactivation must not automatically delete or rewrite:

- Attendance records.
- Leave requests and history.
- Payroll records and payslips.
- Employee documents.
- Employment history.
- Audit records.

Historical records must remain associated with the original employee profile and organization.

Retention, archival, and deletion must follow the applicable data-retention rules.

### 13. Open Decisions

The following details require separate decisions:

- Whether employment suspension automatically suspends organization account access.
- Whether employees in Notice Period retain normal account access.
- Whether an employee can be reactivated after termination or must receive a new profile.
- Which status transitions are permitted.
- Whether termination requires a reason, supporting documents, or both.
- Whether a termination can be scheduled for a future effective date and how access is handled before that date.
- Whether terminated employee profiles are automatically archived after a defined period.
- Which roles can reverse or correct a termination.

### 14. Related Documents

- Identity Model
- Authentication
- Authorization Model
- Employee Profile Data Model
- Tenant Isolation
- Database Relationships and Constraints
- API Catalogue
- Security Baseline

### 15. Approval Criteria

This workflow can be approved when:

- Employment and account statuses are clearly separated.
- Immediate account suspension on termination is confirmed.
- Session revocation is defined.
- Permissions and valid status transitions are documented.
- Historical record preservation is confirmed.
- Remaining open decisions are resolved or explicitly deferred.


# 6. Attendance Workflows

## WF-004: Attendance Check-in and Check-out

**Owner:** Organization Module

**Status:** Proposed

### 1. Purpose

Record employee attendance activity using the attendance policies and schedules configured by the organization.

### 2. Actors

- Employee.
- Authorized organization administrator or HR user.
- Attendance services.
- Background processing services.
- Location verification services.

### 3. Preconditions

- Organization is active.
- Employee belongs to the authenticated organization.
- Employee's Organization Account is active.
- Employee has an eligible employment status.
- The employee's location type and employment type are available.
- The requested operation is permitted.

### 4. Organization-Specific Attendance Policies

Each organization can configure its own attendance rules.

Attendance policies are automatically selected based on combinations of:

**Employee location type:**
- Office.
- Remote.

**Employment type:**
- Full-time.
- Part-time.
- Contract.
- Intern.
- Temporary.
- Other employment types supported by the organization.

Examples of policy combinations:

- Office + Full-time.
- Office + Part-time.
- Office + Intern.
- Remote + Full-time.
- Remote + Intern.
- Remote + Part-time.

Each combination may have different:
- Working days and schedules.
- Check-in and check-out times.
- Late arrival rules.
- Early checkout rules.
- Location verification requirements.
- Grace periods and other attendance conditions.

Organizations control their own attendance configurations. The system must not impose one universal attendance policy on every organization.

#### Default Attendance Times

When an organization has not created a matching attendance policy for an employee's location type and employment type, the system uses these default attendance times:

- Default check-in time: **10:00 AM**.
- Default check-out time: **6:30 PM**.

These are fallback times, not mandatory times for every organization.

Other attendance rules and schedule requirements must follow the applicable organization configuration. The default times do not automatically define late-arrival rules, early checkout rules, or location verification requirements.

### 5. Automatic Policy Assignment

The system automatically identifies the applicable attendance policy using the employee's current:

- Location type.
- Employment type.

When either value changes, the system automatically evaluates the employee's applicable attendance policy again.

Examples:

- Office + Full-time changes to Remote + Full-time: the system applies the Remote + Full-time policy.
- Remote + Intern changes to Remote + Full-time: the system applies the Remote + Full-time policy.

The updated policy applies from the effective date of the employee's new assignment.

Previous attendance records must retain the policy and rules that applied when those records were created.

### 6. Main Flow

1. Employee initiates check-in or check-out.
2. System authenticates the Organization Account.
3. System resolves the associated Employee Profile.
4. System verifies employee ownership and eligibility.
5. System identifies the employee's current location type and employment type.
6. System automatically identifies the applicable attendance policy.
7. If no matching policy exists, the system uses the default check-in and check-out times.
8. System loads the applicable schedule and attendance rules.
9. System validates the submitted attendance information.
10. System evaluates the requested operation against the applicable rules.
11. Attendance record is created or updated according to the approved rules.
12. System returns the attendance result to the employee.

### 7. Attendance Information and Validation

Depending on the applicable organization policy, the system may validate:

- Check-in or check-out timestamp.
- Employee location.
- GPS coordinates and location accuracy.
- Office or remote work location requirements.
- Check-in and check-out eligibility.
- Late arrival and early checkout rules.
- Required reasons or notes.
- Applicable working day and schedule.

The system must use server-side validation for attendance operations.

### 8. Attendance State and Transitions

Attendance states and check-in/check-out transitions must be formally defined.

The workflow must prevent invalid operations, including:

- Duplicate check-in.
- Check-out without a valid check-in.
- Duplicate check-out.
- Conflicting attendance records.

Exact attendance states and transition rules remain to be defined.

### 9. Permissions

The system must enforce:

- Employee attendance check-in permission.
- Employee attendance check-out permission.
- Organization attendance policy management permission.
- Organization attendance schedule management permission.

Employees can perform attendance operations only for their own Employee Profile.

### 10. Transactional Boundaries

The system must ensure:

- Duplicate or conflicting attendance operations are prevented.
- Attendance records belong to the authenticated organization.
- Attendance records are associated with the correct Employee Profile.
- The applicable policy is identified correctly.
- Attendance timestamps and policy information are preserved consistently.
- Policy changes and employee assignment changes are applied according to their effective dates.

Repeated requests must be handled safely.

### 11. Notifications

Relevant attendance notifications may be generated according to organization configuration.

Notification delivery failure must not invalidate a successfully recorded attendance operation.

### 12. Audit Events

The system should record relevant events, including:

- Employee check-in.
- Employee check-out.
- Automatic checkout.
- Rejected attendance operation.
- Attendance policy applied to an attendance record.
- Relevant attendance configuration changes.
- Employee location type or employment type changes that affect policy assignment.

### 13. Failure Handling

The system must handle:

- Duplicate check-in or check-out requests.
- Invalid employee location.
- Missing check-in.
- Unavailable location services.
- Network failures.
- Missing or invalid attendance policy.
- Missing or conflicting schedule.
- Unauthorized attendance operations.
- Employee or organization status changes during an operation.

When no matching attendance policy exists, the default check-in and check-out times must be used rather than rejecting attendance solely because a matching policy was not configured.

### 14. Historical Behavior

The system must preserve:

- Original attendance timestamps.
- Check-in and check-out information.
- Applicable attendance policy information.
- Relevant schedule information.
- Attendance calculation results.
- Required review flags and historical changes.

Changes to an organization's current attendance policies or an employee's location type or employment type must not silently rewrite historical attendance records.

### 15. Open Decisions

- Whether employees can have individual attendance policy overrides.
- Exact attendance states and transition rules.
- Location verification requirements and supported methods.
- Automatic checkout rules and timing.
- Attendance correction and review requirements.
- Policy effective dates and historical versioning details.
- How missing or conflicting schedule configurations are handled.
- Which additional attendance rules should have system-wide fallback values, if any.

### 16. Related Documents

- Employee Profile Data Model.
- Attendance ERD.
- Collection Catalogue.
- Database Relationships and Constraints.
- API Catalogue.
- Authorization Model.
- Tenant Isolation.
- Security Baseline.

### 17. Approval Criteria

This workflow can be approved when:

- Organization-specific attendance policies are defined.
- Automatic policy assignment based on employee location type and employment type is documented.
- Default attendance times are documented.
- Policy changes follow employee assignment effective dates.
- Check-in and check-out transitions are defined.
- Location verification requirements are established.
- Transactional consistency and duplicate prevention are addressed.
- Historical attendance preservation is confirmed.

## WF-005: Attendance Review and Correction

**Owner:** Organization Module

**Status:** Proposed

### 1. Purpose

Review attendance issues, allow employees to request corrections, and enable authorized organization users to approve, reject, or apply permitted attendance adjustments.

### 2. Actors

- Employee.
- Authorized attendance reviewer.
- Authorized HR user.
- Organization administrator.
- Attendance services.
- Notification services.

### 3. Preconditions

- Attendance record exists.
- Attendance record belongs to the authenticated organization.
- Actor has the appropriate permission.
- Correction request or review reason is provided.
- The requested correction is permitted under organization policy.

### 4. Main Flow

1. Employee or authorized reviewer identifies an attendance issue.
2. Employee submits a correction request, or an authorized reviewer initiates a review.
3. System validates attendance ownership and actor permissions.
4. System creates an attendance review record containing the reason and relevant information.
5. The request is assigned or made available to an authorized reviewer.
6. Reviewer examines the original attendance information and requested correction.
7. Reviewer may approve, reject, or request additional information.
8. If additional information is requested, the employee or relevant actor provides it.
9. Reviewer makes a final decision.
10. If approved, the system applies the authorized correction to the attendance record.
11. System preserves the original attendance information and records the correction history.
12. Relevant notifications are generated.

### 5. Correction Request Information

A correction request may contain:

- Attendance record reference.
- Employee reference.
- Requested check-in time correction.
- Requested check-out time correction.
- Reason for correction.
- Supporting information or documents, where required.
- Submission timestamp.

The system must distinguish between the original recorded values and requested corrected values.

### 6. Review States

Proposed review states:

- Pending.
- Under Review.
- Additional Information Required.
- Approved.
- Rejected.
- Cancelled.

The exact permitted state transitions must be defined.

### 7. Correction Rules

- Only authorized users may approve or apply attendance corrections.
- Employees may request corrections for their own attendance records.
- A reviewer must have permission to review the relevant employee's attendance.
- Approved corrections must update the applicable attendance information.
- Original timestamps and values must remain available in the correction history.
- Each correction must include its reason, actor, and timestamp.
- Rejected requests must not change the attendance record.
- A correction must not silently change unrelated attendance records.
- Conflicting or duplicate correction requests must be handled safely.

### 8. Permissions

The system must enforce separate permissions for:

- Employee attendance correction requests.
- Attendance review.
- Attendance correction approval.
- Attendance correction rejection.
- Attendance correction application.
- Viewing attendance correction history.

An employee may only request corrections for their own Employee Profile.

### 9. Transactional Boundaries

The system must ensure:

- Review decisions are recorded consistently.
- An approved correction and its attendance update remain consistent.
- Duplicate correction applications are prevented.
- Conflicting corrections are detected.
- Original attendance information is preserved.
- Every correction is associated with the correct organization and employee.

If a correction cannot be applied, the system must not mark it as successfully completed.

### 10. Notifications

Relevant notifications may be generated for:

- Employee correction request submission.
- Reviewer assignment or availability.
- Additional information requests.
- Correction approval.
- Correction rejection.
- Successful correction application.

Notification delivery failure must not invalidate a successfully recorded review decision.

### 11. Audit Events

The system should record:

- Attendance correction request submitted.
- Attendance review started.
- Additional information requested.
- Additional information submitted.
- Attendance correction approved.
- Attendance correction rejected.
- Attendance correction applied.
- Attendance correction cancelled.

Audit information should include the actor, organization, employee, attendance record, action, timestamp, reason, and relevant before-and-after values.

### 12. Failure Handling

The system must prevent:

- Unauthorized correction requests or approvals.
- Cross-organization attendance modification.
- Corrections to nonexistent attendance records.
- Duplicate correction applications.
- Conflicting correction requests.
- Approval of an already rejected or cancelled request.
- Modification without preserving original attendance information.
- Unauthorized modification of finalized attendance records.

The system must handle repeated requests safely.

### 13. Historical Behavior

The system must preserve:

- Original attendance timestamps.
- Original attendance information.
- Requested correction values.
- Review decisions and reasons.
- Approved corrected values.
- Actor and timestamp for each action.
- Complete correction history.

Historical attendance and correction information must remain available according to the organization's retention rules.

### 14. Open Decisions

- Whether employees can request corrections only for their own attendance or whether managers can also submit requests on their behalf.
- Whether reviewers can directly correct attendance without an employee request.
- Whether the same reviewer can approve their own submitted correction.
- Whether approved corrections require one or multiple approval levels.
- Whether finalized attendance records can be corrected and under what conditions.
- Whether correction requests have a submission deadline.
- Whether employees can cancel pending requests.
- Whether approved corrections can be reversed through another correction.
- Which supporting documents are required for specific correction types.

### 15. Related Documents

- WF-004: Attendance Check-in and Check-out.
- Employee Profile Data Model.
- Attendance ERD.
- Database Relationships and Constraints.
- Authorization Model.
- API Catalogue.
- Security Baseline.

### 16. Approval Criteria

This workflow can be approved when:

- Correction request and review responsibilities are defined.
- Review states and transitions are established.
- Approval and rejection permissions are documented.
- Original attendance information and correction history are preserved.
- Duplicate and conflicting corrections are prevented.
- Finalized attendance correction rules are established.


# 7. Leave Workflows

## WF-006: Leave Application and Submission

**Owner:** Organization Module

**Status:** Proposed

### 1. Purpose

Allow employees to submit leave requests according to their organization's leave types, policies, eligibility rules, and available leave balances.

### 2. Actors

- Employee.
- Leave management services.
- Notification services.

### 3. Preconditions

- Organization is active.
- Employee belongs to the authenticated organization.
- Employee's Organization Account is active.
- Employee has an eligible employment status.
- Employee is eligible to request the selected leave type.
- Applicable leave type and policy are available.
- Requested dates are valid.
- Required information is provided.

### 4. Main Flow

1. Employee opens the leave application section.
2. System resolves the authenticated employee's Employee Profile.
3. System loads the leave types available to that employee.
4. Employee selects a leave type.
5. Employee provides the requested start date and end date.
6. Employee provides any required reason or additional information.
7. Employee submits the leave request.
8. System validates employee ownership and submission permissions.
9. System validates the requested dates and applicable leave rules.
10. System checks applicable leave balance and eligibility requirements.
11. System checks for prohibited overlapping leave requests.
12. System creates the leave request.
13. System records the applicable leave policy context.
14. Request is submitted for review.
15. System notifies the assigned reviewer.
16. Employee receives submission confirmation and can view the request status.

### 5. Leave Request Information

A leave request may contain:

- Leave request ID.
- Employee Profile ID.
- Organization ID.
- Leave type.
- Start date.
- End date.
- Requested duration.
- Reason or description.
- Supporting documents, where required.
- Submission timestamp.
- Applicable leave policy reference or snapshot.
- Request status.

The system must calculate leave duration according to the applicable organization policy, including working days, holidays, and other configured rules.

### 6. Leave Validation

The system must validate:

- Employee eligibility for the selected leave type.
- Start date and end date.
- Date range validity.
- Applicable leave policy.
- Available leave balance, where applicable.
- Minimum or maximum leave duration, where configured.
- Advance notice requirements, where configured.
- Overlapping or duplicate leave requests.
- Required reasons and supporting documents.
- Organization ownership and employee permissions.

Leave rules must be configurable by each organization.

### 7. Leave Request States

Proposed states:

- Draft (if draft functionality is supported).
- Submitted.
- Pending Review.

The final state model and transitions must be defined together with WF-007.

Submitting a request must not automatically mean the leave has been approved.

### 8. Permissions

The system must enforce:

- Employee leave request creation.
- Employee leave request submission.
- Employee access to their own leave requests.
- Access to relevant leave types and policies.

Employees may submit requests only for their own Employee Profile.

### 9. Transactional Boundaries

The system must ensure:

- Leave request creation and submission remain consistent.
- Required workflow records are created successfully.
- Duplicate submissions are prevented.
- Leave requests belong to the authenticated organization.
- Leave requests are associated with the correct Employee Profile.
- Applicable leave policy information is preserved.

Submitting a request must not deduct approved leave balance unless the organization's defined balance rules explicitly require a reservation or adjustment.

### 10. Notifications

Relevant notifications may be generated for:

- Successful leave request submission.
- Assigned reviewer notification.
- Employee submission confirmation.
- Submission failure, where appropriate.

Notification delivery failure must not invalidate a successfully submitted leave request.

### 11. Audit Events

The system should record:

- Leave request created.
- Leave request submitted.
- Leave request draft saved, if supported.
- Leave request submission rejected by validation.
- Relevant leave request information updated before submission.

Audit information should include the actor, employee, organization, action, timestamp, and relevant request details.

### 12. Failure Handling

The system must prevent:

- Unauthorized leave submissions.
- Cross-organization leave requests.
- Invalid date ranges.
- Prohibited overlapping leave requests.
- Duplicate submissions.
- Requests for unavailable or ineligible leave types.
- Requests that violate applicable leave policies.
- Submission with missing required information.

The system must handle repeated submission attempts safely.

### 13. Historical Behavior

The system must preserve:

- Submitted leave request details.
- Original requested dates and duration.
- Leave type.
- Applicable policy context.
- Submission timestamp.
- Request history and subsequent review decisions.

Changes to current leave policies must not silently rewrite previously submitted leave requests.

### 14. Open Decisions

- Whether employees can save leave requests as drafts.
- Whether employees can edit or cancel requests after submission.
- How leave balance is calculated and reserved during pending approval.
- Whether overlapping requests are always prohibited or can be permitted under specific conditions.
- Which leave types require supporting documents.
- Whether half-day or hourly leave is supported.
- How holidays and non-working days affect leave duration.
- Whether employees can submit past-date leave requests.
- How leave requests are assigned to reviewers.

### 15. Related Documents

- WF-007: Leave Approval and Rejection.
- WF-008: Leave Cancellation.
- Employee Profile Data Model.
- Leave ERD.
- Collection Catalogue.
- Database Relationships and Constraints.
- Authorization Model.
- API Catalogue.
- Security Baseline.

### 16. Approval Criteria

This workflow can be approved when:

- Leave request information is defined.
- Organization-specific leave policies are supported.
- Employee eligibility and date validation are documented.
- Leave request states and submission behavior are established.
- Leave balance handling is defined.
- Duplicate and overlapping request handling is documented.
- Historical request preservation is confirmed.

## WF-007: Leave Approval and Rejection

**Owner:** Organization Module

**Status:** Proposed

### 1. Purpose

Allow authorized organization users to review employee leave requests and approve or reject them according to the organization's leave policies and approval rules.

### 2. Actors

- Authorized leave reviewer.
- Authorized HR user.
- Organization administrator.
- Employee.
- Leave management services.
- Notification services.

### 3. Preconditions

- Leave request exists.
- Leave request belongs to the authenticated organization.
- Request is in a reviewable state.
- Actor has the required approval or rejection permission.
- Actor is authorized to review the specific request.
- Applicable leave policy and balance information are available.

### 4. Main Flow

1. Reviewer opens a pending leave request.
2. System validates reviewer authentication, organization ownership, and permissions.
3. System displays the request details, including employee information, leave type, requested dates, duration, and relevant balance information.
4. Reviewer examines the request and applicable leave rules.
5. Reviewer chooses to approve or reject the request.
6. Reviewer provides a decision reason or additional information where required.
7. System validates that the request is still reviewable.
8. System revalidates applicable leave rules and balance requirements.
9. System records the reviewer's decision and timestamp.
10. If approved, the leave request status becomes `Approved`.
11. If rejected, the leave request status becomes `Rejected`.
12. Leave balance and related records are updated according to the organization's policy.
13. The decision and related changes are recorded in the request history and audit log.
14. Employee is notified of the decision.

### 5. Approval and Rejection Rules

- Only authorized reviewers may approve or reject leave requests.
- A reviewer must have permission to review the relevant employee's request.
- A reviewer cannot decide on a request that is already approved, rejected, or otherwise no longer reviewable.
- The system must revalidate the request before applying a decision.
- Approval must follow the applicable organization leave policy.
- Rejection must preserve the original request details.
- Rejection must not deduct approved leave balance.
- Approval must update leave balance according to the organization's configured rules.
- Decision reasons must be recorded where required.
- Repeated or conflicting decisions must be prevented.

### 6. Leave Request States

Proposed states:

- Submitted.
- Pending Review.
- Approved.
- Rejected.
- Additional Information Required, if supported.
- Cancelled.

The final state model and permitted transitions must be defined consistently with WF-006 and WF-008.

### 7. Permissions

The system must enforce separate permissions for:

- Viewing pending leave requests.
- Reviewing leave requests.
- Approving leave requests.
- Rejecting leave requests.
- Viewing employee leave balances.
- Managing leave balances, where separately authorized.

An organization administrator or HR user does not automatically receive every leave approval permission. Access must be determined by assigned permissions.

Employees may view their own requests and decisions but cannot approve or reject their own requests unless a separately approved business rule explicitly permits it.

### 8. Leave Balance and Related Records

When a leave request is approved:

- The system updates the employee's leave balance according to the applicable leave policy.
- The approved leave duration is recorded.
- Relevant leave history is created.
- Any existing balance reservation is finalized or adjusted.
- Related records remain associated with the correct employee and organization.

When a leave request is rejected:

- No approved leave deduction is applied.
- Any pending balance reservation is released, if applicable.
- The rejection decision is recorded.

The exact balance calculation, reservation, and adjustment rules must be defined in the leave domain model.

### 9. Transactional Boundaries

The system must ensure:

- Leave decision and mandatory balance changes remain consistent.
- Duplicate decisions are prevented.
- Conflicting decisions cannot be applied.
- Leave balance cannot be incorrectly deducted.
- Review history is recorded consistently.
- All affected records belong to the same organization.

If a mandatory balance update fails, the system must not leave the request marked as successfully approved while the required balance changes remain incomplete.

Notification delivery may happen asynchronously and must not reverse a successfully completed decision.

### 10. Notifications

Relevant notifications may be generated for:

- Leave request approval.
- Leave request rejection.
- Additional information requests, if supported.
- Relevant organization administrators or HR users, where configured.

The employee should receive the decision and relevant information.

Notification delivery failure must not invalidate a successfully recorded decision.

### 11. Audit Events

The system should record:

- Leave request reviewed.
- Leave request approved.
- Leave request rejected.
- Reviewer identity.
- Decision timestamp.
- Decision reason, where applicable.
- Leave balance updated.
- Balance reservation released or finalized.
- Related leave history created.

Audit records must identify the actor, organization, employee, leave request, action, timestamp, and relevant before-and-after values.

### 12. Failure Handling

The system must prevent:

- Unauthorized approval or rejection.
- Cross-organization request modification.
- Duplicate decisions.
- Conflicting approval and rejection operations.
- Decisions on already finalized requests.
- Invalid leave balance deductions.
- Approval when mandatory policy requirements are not satisfied.
- Partial completion of mandatory decision and balance updates.

Repeated decision requests must be handled safely.

### 13. Historical Behavior

The system must preserve:

- Original leave request details.
- Requested dates and duration.
- Applicable leave policy context.
- Reviewer identity.
- Approval or rejection decision.
- Decision timestamp and reason.
- Leave balance changes.
- Complete review history.

Changes to current leave policies must not silently rewrite historical decisions.

### 14. Open Decisions

- Whether organizations support multiple approval levels.
- Whether reviewers can approve their own leave requests.
- Whether a reviewer can delegate approval authority.
- Whether additional information can be requested during review.
- Whether approval reasons are mandatory.
- How pending leave balance reservations work.
- Whether approval can be reversed and how the balance is restored.
- How reviewer assignment is determined.
- Whether approval can be scheduled or delayed.

### 15. Related Documents

- WF-006: Leave Application and Submission.
- WF-008: Leave Cancellation.
- Leave ERD.
- Employee Profile Data Model.
- Database Relationships and Constraints.
- Authorization Model.
- API Catalogue.
- Security Baseline.

### 16. Approval Criteria

This workflow can be approved when:

- Reviewer permissions and responsibilities are defined.
- Leave request decision states and transitions are established.
- Approval and rejection rules are documented.
- Leave balance updates are defined.
- Transactional consistency is addressed.
- Historical decision preservation is confirmed.
- Multiple-level approval and delegation requirements are resolved or explicitly deferred.


## WF-008: Leave Cancellation

**Owner:** Organization Module

**Status:** Proposed

### 1. Purpose

Handle cancellation of submitted, pending, or approved leave requests while maintaining correct leave balances, approval history, and employee records.

### 2. Actors

- Employee.
- Authorized leave reviewer.
- Authorized HR user.
- Organization administrator.
- Leave management services.
- Notification services.

### 3. Preconditions

- Leave request exists.
- Leave request belongs to the authenticated organization.
- Current request state allows the requested cancellation.
- Actor has the required cancellation permission.
- Applicable cancellation rules are available.

### 4. Main Flow

1. Employee or authorized organization user selects a leave request.
2. System validates organization ownership and actor permissions.
3. System checks the current leave request state.
4. System evaluates the applicable cancellation rules.
5. System determines whether cancellation can be completed directly or requires review.
6. If review is required, a cancellation request is created and assigned to an authorized reviewer.
7. Authorized reviewer examines the cancellation request, where applicable.
8. Cancellation is approved, rejected, or completed according to the applicable rules.
9. System updates the leave request state.
10. System processes the required leave balance changes.
11. System records the cancellation decision and history.
12. Relevant employees and organization users are notified.

### 5. Cancellation Rules

Cancellation behavior depends on the current leave request state.

**Submitted or Pending Review:**
- Employee may request cancellation of their own leave request.
- The request can be withdrawn or cancelled according to organization policy.
- No approved leave deduction should remain.
- Any pending balance reservation must be released, if applicable.

**Approved:**
- Employee may request cancellation of approved leave according to organization policy.
- Cancellation may require reviewer approval.
- If cancellation is approved, the applicable leave balance must be restored or adjusted.
- If the leave has already started or partially been taken, the system must apply the organization's configured rules.
- Cancellation must not automatically delete the original approved leave request.

**Rejected or Already Cancelled:**
- Cancellation must not be processed again.
- The original request and decision history must remain preserved.

### 6. Cancellation States

Proposed states:

- Cancellation Requested.
- Cancellation Under Review.
- Cancellation Approved.
- Cancellation Rejected.
- Cancelled.

The final state model and transitions must be defined consistently with WF-006 and WF-007.

### 7. Permissions

The system must enforce separate permissions for:

- Employee cancellation of own leave requests.
- Employee submission of cancellation requests.
- Reviewing cancellation requests.
- Approving cancellation requests.
- Rejecting cancellation requests.
- Administrative cancellation of employee leave requests.

Employees may cancel or request cancellation only for their own Employee Profile.

Authorized organization users may act on employee requests according to their assigned permissions.

### 8. Leave Balance Handling

The system must process balance changes according to the request state and applicable leave policy.

- Pending requests must not create an approved leave deduction.
- Any balance reservation associated with a pending request must be released when the request is cancelled.
- Approved leave cancellation must restore the applicable balance when permitted.
- Partially taken leave must be adjusted according to organization policy.
- Rejected cancellation requests must not change the approved leave balance.
- Repeated cancellation operations must not restore the same balance more than once.

Every balance change must be recorded in leave history.

### 9. Transactional Boundaries

The system must ensure:

- Cancellation status and required balance changes remain consistent.
- Duplicate cancellation operations are prevented.
- Balance restoration is applied at most once for each approved cancellation.
- Cancellation decisions are recorded consistently.
- Original leave request information remains preserved.
- All affected records belong to the correct organization and employee.

If a mandatory balance operation fails, the system must not mark the cancellation as successfully completed.

Notification delivery may happen asynchronously and must not reverse a successfully completed cancellation.

### 10. Notifications

Relevant notifications may be generated for:

- Cancellation request submitted.
- Cancellation request assigned for review.
- Cancellation approved.
- Cancellation rejected.
- Leave request successfully cancelled.
- Relevant leave balance adjustment.

The employee and relevant reviewer should receive appropriate notifications.

### 11. Audit Events

The system should record:

- Leave cancellation requested.
- Cancellation review started.
- Cancellation approved.
- Cancellation rejected.
- Leave request cancelled.
- Leave balance restored.
- Pending balance reservation released.

Audit information should include the actor, organization, employee, leave request, action, timestamp, reason, and relevant before-and-after values.

### 12. Failure Handling

The system must prevent:

- Unauthorized cancellation.
- Cross-organization cancellation.
- Cancellation of requests in invalid states.
- Duplicate cancellation requests.
- Conflicting cancellation decisions.
- Duplicate leave balance restoration.
- Cancellation that creates an invalid leave balance.
- Unauthorized modification of finalized leave requests.

Repeated cancellation requests must be handled safely.

### 13. Historical Behavior

The system must preserve:

- Original leave request.
- Original requested dates and duration.
- Original approval or rejection decision.
- Cancellation request and decision history.
- Cancellation reason.
- Actor and timestamp for every action.
- Leave balance adjustments and restoration records.

Cancellation must not delete the original leave request or rewrite its historical approval information.

### 14. Open Decisions

- Whether pending leave requests can be cancelled directly without reviewer approval.
- Whether approved leave cancellation always requires reviewer approval.
- Whether cancellation is allowed after leave has started.
- How partially taken leave is handled.
- Whether cancellation requests can be withdrawn.
- Whether organizations can define cancellation deadlines.
- Whether administrative users can cancel approved leave directly.
- How balance restoration works for different leave types.
- Whether cancellation requires a reason or supporting documents.

### 15. Related Documents

- WF-006: Leave Application and Submission.
- WF-007: Leave Approval and Rejection.
- Leave ERD.
- Employee Profile Data Model.
- Database Relationships and Constraints.
- Authorization Model.
- API Catalogue.
- Security Baseline.

### 16. Approval Criteria

This workflow can be approved when:

- Cancellation permissions are defined.
- Cancellation states and transitions are established.
- Pending and approved cancellation behavior is documented.
- Leave balance restoration rules are defined.
- Partial leave cancellation is addressed.
- Duplicate balance restoration is prevented.
- Original request and cancellation history are preserved.


# 8. Schedule Workflows

## WF-009: Schedule Assignment and Changes

**Owner:** Organization Module

**Status:** Proposed

### 1. Purpose

Allow authorized organization users to create, assign, and change employee work schedules while preserving assignment history and ensuring attendance operations use the correct schedule.

### 2. Actors

- Organization administrator.
- Authorized HR user.
- Authorized schedule manager.
- Employee.
- Schedule management services.
- Attendance services.
- Notification services.

### 3. Preconditions

- Organization is active.
- Employee belongs to the authenticated organization.
- Employee has an eligible employment status.
- Work schedule exists and is active.
- Actor has the appropriate permission.
- Assignment dates are valid.
- The selected schedule belongs to the same organization.

### 4. Main Flow

1. Authorized user selects an employee or group of employees.
2. User selects an existing work schedule.
3. User provides the assignment effective date.
4. System validates employee ownership and permissions.
5. System validates that the selected schedule belongs to the organization and is available.
6. System checks existing schedule assignments for date conflicts.
7. System creates or updates the schedule assignment.
8. System records the effective date and assignment history.
9. The applicable schedule becomes available to attendance operations from its effective date.
10. Relevant employees and organization users are notified.

### 5. Schedule Assignment

Organizations can assign work schedules to:

- Individual employees.
- Multiple selected employees.
- Groups of employees, where group assignment is supported.

Each assignment must identify:

- Organization.
- Employee Profile.
- Work schedule.
- Effective start date.
- Effective end date, where applicable.
- Assignment status.
- Actor who created or changed the assignment.
- Creation and modification timestamps.

A schedule assignment must belong to the same organization as the employee and work schedule.

### 6. Schedule Changes

Authorized users may change an employee's assigned work schedule.

When a schedule changes:

- The new assignment must have an effective date.
- The previous assignment's effective period must be preserved.
- The new assignment must not silently rewrite historical attendance.
- Attendance operations must use the schedule applicable to the attendance date.
- Changes must be recorded in assignment history.

A future-dated schedule change must not affect attendance before its effective date.

### 7. Assignment States and Date Rules

Proposed assignment states:

- Scheduled (future effective date).
- Active.
- Ended.
- Cancelled.

The system must define valid state transitions and effective-date behavior.

An employee should not have conflicting active schedule assignments for the same period unless an explicitly supported scheduling rule permits it.

### 8. Permissions

The system must enforce separate permissions for:

- Work schedule creation.
- Work schedule modification.
- Work schedule deactivation.
- Individual schedule assignment.
- Bulk schedule assignment.
- Schedule assignment modification.
- Schedule assignment termination.
- Viewing schedule assignment history.

Employees may view their own assigned schedules according to their access permissions.

### 9. Transactional Boundaries

The system must ensure:

- Assignment creation and required history records remain consistent.
- Employee and schedule ownership are validated.
- Invalid or conflicting date ranges are prevented.
- Duplicate assignments are handled safely.
- Effective dates are recorded consistently.

For bulk assignments, the system must define whether the operation is:

- Fully atomic: all assignments succeed or none are applied.
- Partially successful: valid assignments succeed while failed assignments are reported individually.

The selected behavior must be consistent and clearly communicated to the user.

### 10. Notifications

Relevant notifications may be generated for:

- New schedule assignment.
- Schedule assignment change.
- Upcoming schedule change.
- Schedule assignment ending.
- Bulk assignment results.

Affected employees and relevant organization administrators or HR users should receive notifications according to organization configuration.

Notification delivery failure must not invalidate a successfully completed assignment.

### 11. Audit Events

The system should record:

- Work schedule assigned.
- Schedule assignment changed.
- Schedule assignment effective date changed.
- Schedule assignment ended.
- Schedule assignment cancelled.
- Bulk schedule assignment completed.
- Bulk assignment partially or fully failed.

Audit information should include the actor, organization, employee, previous schedule, new schedule, effective dates, action, and timestamp.

### 12. Failure Handling

The system must prevent:

- Unauthorized schedule assignments.
- Cross-organization schedule assignment.
- Assignment to nonexistent or unavailable schedules.
- Invalid effective dates.
- Prohibited overlapping assignments.
- Conflicting schedule changes.
- Historical assignment information being overwritten.
- Duplicate bulk assignment operations.

The system must clearly report failed assignments and their reasons.

### 13. Historical Behavior

The system must preserve:

- Previous schedule assignments.
- Assignment effective start and end dates.
- Assignment changes and cancellation history.
- Actor responsible for each change.
- Schedule information applicable to historical attendance.

Changing an employee's current schedule must not silently change previously recorded attendance or historical schedule assignments.

### 14. Open Decisions

- Whether employees can have multiple schedules within one day or week.
- Whether rotating or shift-based schedules are supported.
- Whether schedule assignments can be made directly to departments or groups.
- Whether group membership changes automatically affect schedule assignments.
- Whether employees can request schedule changes.
- Whether schedule changes require approval.
- Whether bulk assignment is atomic or partially successful.
- Whether an employee can have individual schedule exceptions.
- How schedule assignments interact with employee location type and employment type.
- How future-dated assignment changes can be edited or cancelled.

### 15. Related Documents

- WF-004: Attendance Check-in and Check-out.
- WF-005: Attendance Review and Correction.
- Employee Profile Data Model.
- Organization ERD.
- Attendance ERD.
- Database Relationships and Constraints.
- Authorization Model.
- API Catalogue.
- Security Baseline.

### 16. Approval Criteria

This workflow can be approved when:

- Schedule assignment responsibilities and permissions are defined.
- Individual and bulk assignment behavior is documented.
- Effective-date rules are established.
- Assignment states and transitions are defined.
- Overlapping assignment behavior is resolved.
- Bulk assignment transaction behavior is established.
- Historical schedule preservation is confirmed.


# 9. Payroll Workflows

## WF-010: Payroll Preparation

**Owner:** Organization Module

**Status:** Proposed

### 1. Purpose

Prepare payroll records for a defined payroll period by collecting applicable employee salary information, attendance data, and approved adjustments, then calculating and validating payroll amounts before submitting them for review.

Payroll preparation does not mean payroll approval, publication, or payment.

### 2. Actors

- Authorized payroll administrator.
- Authorized payroll preparer.
- Payroll processing services.
- Attendance services.
- Employee services.
- Notification services.

### 3. Preconditions

- Organization is active.
- Payroll configuration exists.
- Payroll period is defined and valid.
- Applicable employee records are available.
- Applicable salary information is available.
- Required attendance information is available or its incomplete status is identified.
- Actor has payroll preparation permission.

### 4. Main Flow

1. Authorized payroll administrator selects a payroll period.
2. System validates the selected period and organization payroll configuration.
3. System identifies employees eligible for payroll in that period.
4. System gathers applicable salary information for each eligible employee.
5. System gathers relevant attendance, leave, and approved adjustment information.
6. System applies the organization's configured payroll rules.
7. System calculates each employee's payroll.
8. System creates payroll records in Draft state.
9. System performs payroll validation checks.
10. The payroll administrator reviews validation results.
11. Once preparation is complete and required checks pass, the payroll is marked Prepared.
12. The prepared payroll becomes available for the payroll review and approval workflow.

### 5. Employee Eligibility

The system must identify which employees are eligible for the selected payroll period.

Eligibility may depend on:

- Employment status during the payroll period.
- Employment start date.
- Employment end date.
- Applicable salary information.
- Employment type.
- Organization payroll configuration.

Employees who joined or left during the period may require prorated payroll calculations according to organization policy.

The system must not assume that every employee with an Employee Profile is automatically eligible for every payroll period.

### 6. Payroll Inputs and Calculations

The system may gather the following information:

**Salary information**
- Applicable salary structure.
- Basic salary.
- Allowances.
- Benefits.
- Other configured earnings.

**Attendance and leave information**
- Applicable attendance records.
- Approved leave information.
- Unpaid leave, where applicable.
- Approved attendance corrections.
- Other attendance-related payroll adjustments.

**Additional adjustments**
- Bonuses.
- Incentives.
- Overtime, if supported.
- Deductions.
- Advances or loan deductions, if supported.
- Other authorized payroll adjustments.

All calculations must follow the organization's configured payroll rules.

The system must distinguish between approved adjustments and adjustments that are still pending review.

Pending or unapproved adjustments must not be included unless an explicitly approved payroll rule allows them.

### 7. Payroll Record Preparation

Each prepared employee payroll record should identify:

- Organization.
- Employee Profile.
- Payroll period.
- Applicable salary information.
- Earnings breakdown.
- Deductions breakdown.
- Adjustment details.
- Gross earnings.
- Total deductions.
- Net payable amount.
- Calculation status.
- Preparation timestamp.
- Prepared by.

The payroll record must retain enough information to explain how its calculated amounts were produced.

The exact fields and calculation structure will be finalized during database and payroll design.

### 8. Payroll States

Proposed payroll states:

- Draft: Payroll preparation has started or records are being generated.
- Prepared: Payroll records have been calculated and passed required preparation checks.
- Preparation Failed: Payroll preparation could not be completed successfully.

A Prepared payroll must not automatically become Approved, Published, or Paid.

The transition from Prepared to the next payroll workflow must be defined by WF-011: Payroll Approval and Publication.

### 9. Validation Rules

Before payroll is marked Prepared, the system must validate:

- Payroll period is valid.
- Employee eligibility is determined.
- Required salary information exists.
- Salary information applies to the selected period.
- Attendance information meets the organization's payroll requirements.
- Adjustments are valid and authorized.
- Calculations are completed successfully.
- Required payroll totals are consistent.
- Duplicate payroll processing is prevented.

The system must identify records with missing or inconsistent information and report the affected employees.

### 10. Permissions

The system must enforce separate permissions for:

- Preparing payroll.
- Viewing payroll records.
- Viewing individual employee payroll details.
- Managing payroll adjustments.
- Reviewing prepared payroll.
- Approving or publishing payroll.

Payroll preparation permission must not automatically grant payroll approval or publication permission.

Access to salary and payroll information must be restricted to authorized users.

### 11. Transactional Boundaries

The system must ensure:

- Payroll calculations and payroll record creation remain consistent.
- Duplicate payroll preparation for the same organization and period is prevented.
- Repeated requests do not create duplicate payroll records.
- Partial failures are identified and reported.
- Payroll records are not marked Prepared when required calculations or validations remain incomplete.

The system must define whether payroll preparation is fully atomic or allows employee-level partial preparation.

If partial preparation is supported, incomplete employee records must be clearly identified and must not be treated as successfully prepared.

### 12. Notifications

Relevant notifications may be generated for:

- Payroll preparation started.
- Payroll preparation completed.
- Payroll preparation failed.
- Payroll records requiring correction or missing information.
- Payroll ready for review.

Notifications should be sent to authorized payroll administrators and relevant reviewers.

Notification failure must not invalidate successfully prepared payroll records.

### 13. Audit Events

The system should record:

- Payroll preparation started.
- Payroll preparation completed.
- Payroll preparation failed.
- Payroll calculation completed.
- Payroll preparation retried.
- Payroll preparation corrected or regenerated.

Audit information should include:

- Organization.
- Payroll period.
- Actor or initiating process.
- Timestamp.
- Preparation result.
- Relevant failure or validation details.

### 14. Failure Handling

The system must define how to handle:

- Missing salary information.
- Missing or incomplete attendance data.
- Invalid or unapproved adjustments.
- Employees with unclear payroll eligibility.
- Invalid payroll configuration.
- Calculation errors.
- Duplicate preparation requests.
- Partial employee-level failures.
- System or database failures during preparation.

The system must not silently calculate payroll using missing or invalid information.

Where preparation cannot be completed, the affected records and reasons must be reported so authorized users can resolve the issues.

### 15. Historical Behavior

The system must preserve the information used to prepare payroll, including:

- Applicable salary information.
- Attendance and leave inputs.
- Approved adjustments.
- Calculation rules or their relevant version.
- Calculated earnings and deductions.
- Preparation result and timestamp.
- Actor or process responsible for preparation.

Changes to current salary, attendance, employee profile, or payroll configuration must not silently rewrite previously prepared payroll records.

If payroll must be recalculated, the system must preserve the previous preparation history and record the new calculation.

### 16. Open Decisions

- Whether payroll periods are monthly only or support other frequencies.
- Whether payroll preparation is fully atomic or supports partial employee-level preparation.
- How employees joining or leaving during a payroll period are handled.
- How missing attendance information affects payroll preparation.
- Whether payroll can be prepared before the period ends.
- How salary changes during a payroll period are handled.
- Which earnings and deductions are supported.
- Whether overtime, advances, loans, bonuses, and incentives are included.
- Whether adjustments require separate approval before payroll preparation.
- Whether prepared payroll can be edited directly or must be recalculated.
- Who can initiate payroll preparation and retry failed preparation.
- How payroll calculation rules are versioned and preserved.

### 17. Related Documents

- WF-004: Attendance Check-in and Check-out.
- WF-005: Attendance Review and Correction.
- WF-006: Leave Application and Submission.
- WF-007: Leave Approval and Rejection.
- WF-009: Schedule Assignment and Changes.
- WF-011: Payroll Approval and Publication.
- Payroll ERD.
- Employee Profile Data Model.
- Database Relationships and Constraints.
- Authorization Model.
- Security Baseline.

### 18. Approval Criteria

This workflow can be approved when:

- Payroll eligibility rules are defined.
- Payroll inputs and calculation responsibilities are established.
- Missing or incomplete data behavior is resolved.
- Payroll states and transitions are finalized.
- Duplicate processing prevention is defined.
- Partial preparation behavior is decided.
- Historical calculation information is preserved.
- Preparation and approval permissions are clearly separated.


## WF-011: Payroll Approval and Publication

**Owner:** Organization Module

**Status:** Proposed

### 1. Purpose

Define how prepared payroll is reviewed, approved, finalized, and published to employees.

The workflow ensures that payroll receives the required authorization before its financial results are finalized and payslips become available.

Payroll approval, finalization, publication, and actual salary payment are separate operations. Publishing payslips does not mean employees have been paid.

### 2. Actors

- Authorized payroll administrator.
- Authorized payroll reviewer.
- Authorized payroll approver.
- Authorized payroll publisher.
- Employee.
- Payroll processing services.
- Payslip generation services.
- Notification services.

### 3. Preconditions

- Organization is active.
- Payroll preparation is complete.
- Payroll is in the Prepared state.
- Required preparation validations have passed.
- Payroll period and employee records are valid.
- Actor has the appropriate permission for the requested operation.

### 4. Main Flow

1. Authorized payroll administrator submits prepared payroll for review.
2. System validates that the payroll is eligible for review.
3. Payroll status changes to Pending Approval.
4. Authorized reviewer examines payroll totals and employee-level records.
5. Reviewer checks earnings, deductions, adjustments, and validation results.
6. Authorized approver approves or rejects the payroll.
7. System records the decision, actor, timestamp, and relevant comments.
8. If rejected, the payroll is returned for correction and subsequent preparation or resubmission.
9. If approved, payroll becomes eligible for finalization.
10. Authorized user or configured payroll process finalizes the approved payroll.
11. System locks the finalized financial information.
12. Payslips are generated using the finalized payroll records.
13. System validates successful payslip generation.
14. Authorized user or configured process publishes the payslips.
15. Employees receive access to their own published payslips.
16. Relevant administrators, approvers, and employees receive notifications.

### 5. Payroll Review and Approval

The reviewer must be able to examine:

- Payroll period.
- Number of eligible employees.
- Total gross earnings.
- Total deductions.
- Total net payable.
- Individual employee payroll records.
- Salary information used.
- Attendance and leave inputs.
- Approved adjustments.
- Calculation and validation results.
- Any warnings or exceptions.

The approver must be able to approve or reject payroll according to assigned permissions.

A rejection should include a reason explaining why the payroll cannot be approved.

Approval must be recorded with the identity of the approver and the decision timestamp.

### 6. Payroll States

Proposed payroll states:

- **Prepared:** Payroll preparation and required validations are complete.
- **Pending Approval:** Payroll has been submitted for review.
- **Rejected:** Payroll has been rejected and requires correction before resubmission.
- **Approved:** An authorized approver has approved the payroll.
- **Finalized:** Payroll financial information has been locked.
- **Publication Pending:** Payroll is finalized, but payslip generation or publication is incomplete.
- **Published:** Payslips are available to authorized employees.

The system must enforce valid state transitions.

A rejected payroll must not be finalized or published.

A payroll must not be published before finalization.

The exact transition back from Rejected to Prepared, including whether re-preparation is required, must be defined.

### 7. Payroll Finalization

Finalization confirms that the approved payroll's financial results are ready to be preserved.

When payroll is finalized:

- Its financial totals are locked.
- Employee-level payroll amounts are preserved.
- Salary, earnings, deductions, and adjustment details used in the calculation are preserved.
- Finalization actor and timestamp are recorded.
- Ordinary editing of finalized financial records is prevented.
- Any later correction must follow WF-012: Payroll Correction.

Finalization must not automatically initiate or record actual salary transfers.

### 8. Payslip Generation and Publication

After finalization, the system generates payslips using the finalized employee payroll records.

Each payslip should contain the applicable information, such as:

- Organization details.
- Employee details.
- Payroll period.
- Earnings breakdown.
- Deductions breakdown.
- Gross earnings.
- Total deductions.
- Net payable amount.
- Payslip generation date.
- Other organization-configured payroll information.

The exact payslip fields and format will be finalized during payroll and database design.

Before publication, the system must verify that required payslips have been generated successfully.

After publication:

- Employees can access their own published payslips.
- Employees cannot access other employees' payslips.
- Authorized payroll users can access payslips according to their permissions.
- Payslips must retain the financial information from the finalized payroll.

### 9. Permissions

The system must enforce separate permissions for:

- Viewing prepared payroll.
- Reviewing payroll.
- Submitting payroll for approval.
- Approving payroll.
- Rejecting payroll.
- Finalizing payroll.
- Generating payslips.
- Publishing payslips.
- Viewing organization payroll records.
- Viewing individual employee payslips.

Payroll preparation permission must not automatically grant approval permission.

Approval permission must not automatically grant finalization or publication permission.

Employees may only access their own published payslips.

The system should define whether the same person can prepare and approve the same payroll or whether separation of duties is required.

### 10. Transactional Boundaries

The system must ensure:

- Payroll cannot be approved more than once through duplicate requests.
- Payroll cannot be finalized more than once.
- Repeated publication requests do not create duplicate payslips.
- Only approved payroll can be finalized.
- Only finalized payroll can be published.
- Financial information remains consistent throughout the process.
- Approval, finalization, and publication events are recorded reliably.

Finalization must be protected against concurrent operations.

Payslip generation and publication must support safe retries without changing finalized financial calculations.

If publication is incomplete, the system must identify which payslips remain unpublished.

### 11. Notifications

Relevant notifications may be generated for:

- Payroll submitted for approval.
- Payroll approved.
- Payroll rejected.
- Payroll finalized.
- Payslips published.
- Payslip generation or publication failure.

Notifications may be sent to:

- Payroll administrator.
- Authorized payroll approver.
- Relevant payroll reviewers.
- Affected employees.

Notification delivery failure must not reverse an approval, finalization, or publication operation that has already succeeded.

### 12. Audit Events

The system should record:

- Payroll submitted for approval.
- Payroll review started or completed.
- Payroll approved.
- Payroll rejected.
- Payroll finalized.
- Payslip generation started or completed.
- Payslip generation failed.
- Payroll published.
- Payslip publication failed or retried.

Audit information should include:

- Organization.
- Payroll period.
- Actor or initiating process.
- Action.
- Previous and resulting payroll states.
- Timestamp.
- Relevant decision comments or failure details.

### 13. Failure Handling

The system must define how to handle:

- Payroll submitted without completed preparation.
- Unauthorized approval or rejection.
- Approval attempts on already processed payroll.
- Concurrent approval or finalization requests.
- Finalization failures.
- Incomplete payslip generation.
- Individual payslip generation failures.
- Publication failures.
- Notification delivery failures.

If payslip generation fails after finalization:

- Finalized payroll must remain finalized.
- Financial calculations must not be repeated unnecessarily.
- Successfully generated payslips must not be duplicated.
- Failed payslips must be identifiable and eligible for retry.
- Publication must remain incomplete until the required publication conditions are satisfied.

If notification delivery fails, the system should retry delivery independently without repeating payroll approval, finalization, or publication.

### 14. Historical Behavior

The system must preserve:

- Original prepared payroll information.
- Approval and rejection decisions.
- Approver identity and decision timestamps.
- Finalized payroll financial information.
- Payslip contents and generation history.
- Publication status and timestamp.
- Relevant audit events.

Once finalized, payroll financial information must not be silently modified.

Any correction to finalized payroll must follow WF-012: Payroll Correction.

Previously published payslips must retain their original financial information unless a formally authorized correction process creates a corrected version.

### 15. Open Decisions

- Whether payroll requires one approver or multiple approval levels.
- Whether the payroll preparer can approve their own payroll.
- Whether approval and finalization can be performed by the same person.
- Whether finalization is automatic after approval or requires a separate authorized action.
- Whether rejection returns payroll to Draft, Prepared, or another correction state.
- Whether payroll can be resubmitted after rejection without full recalculation.
- Whether all payslips must be generated successfully before publication.
- Whether individual payslips can be published separately.
- Whether payslips can be republished or downloaded after publication.
- Whether employees receive notifications immediately upon publication.
- Whether published payslips can be withdrawn or superseded.
- How actual salary payment status will be recorded, if payment tracking is supported.
- How corrections to finalized or published payroll are communicated to employees.

### 16. Related Documents

- WF-010: Payroll Preparation.
- WF-012: Payroll Correction.
- Payroll ERD.
- Employee Profile Data Model.
- Database Relationships and Constraints.
- Authorization Model.
- API Catalogue.
- Security Baseline.

### 17. Approval Criteria

This workflow can be approved when:

- Payroll review and approval responsibilities are defined.
- Approval and rejection transitions are finalized.
- Separation of duties is resolved.
- Finalization rules and permissions are established.
- Payslip generation and publication behavior is defined.
- Failure recovery and retry behavior are established.
- Historical financial information is protected.
- The relationship between payroll publication and actual salary payment is clarified.


## WF-012: Payroll Correction

**Owner:** Organization Module

**Status:** Proposed

### 1. Purpose

Define how authorized users identify, request, review, approve, and apply corrections to payroll information.

The workflow must preserve the original payroll information and maintain a clear history of every correction and its financial impact.

Corrections may be required before or after payroll finalization and publication.

### 2. Actors

- Authorized payroll administrator.
- Authorized payroll correction officer.
- Authorized payroll approver.
- Affected employee.
- Payroll processing services.
- Notification services.

### 3. Preconditions

- Organization is active.
- Relevant payroll record exists.
- Actor has the appropriate payroll correction permission.
- Correction reason is documented.
- The affected payroll period and employee records are identifiable.
- The payroll state allows the requested correction process.

### 4. Main Flow

1. Authorized user identifies a payroll issue.
2. User selects the affected payroll period and employee payroll record, or the relevant payroll batch.
3. User initiates a correction request.
4. User provides the correction reason and supporting information.
5. System validates the actor's permission and the affected payroll record.
6. System evaluates the current payroll state.
7. System determines whether the correction can be made before finalization or requires a separate correction or adjustment record.
8. System records the proposed correction and its expected financial impact.
9. If approval is required, the correction is submitted for review.
10. Authorized approver reviews and approves or rejects the correction.
11. Once approved, the system applies the correction using the appropriate correction method.
12. System records the resulting financial differences and correction history.
13. If the correction affects a finalized or published payslip, the system generates an updated or supplementary payslip according to the approved correction policy.
14. Relevant payroll administrators, approvers, and affected employees are notified.

### 5. Correction Types

The system should support correction of applicable payroll information, including:

- Incorrect salary information.
- Incorrect earnings.
- Incorrect deductions.
- Missing or incorrect allowances.
- Incorrect bonuses or incentives.
- Incorrect attendance-related payroll adjustments.
- Incorrect leave-related payroll adjustments.
- Incorrect overtime calculations, where supported.
- Other authorized payroll calculation errors.

The correction process must identify which payroll inputs or calculated amounts are being corrected.

### 6. Correction Methods

The system must distinguish between payroll states when choosing a correction method.

**A. Payroll not yet finalized**

If payroll is in Draft, Prepared, or Pending Approval state:

- Authorized users may request a correction.
- The affected payroll records may be updated or recalculated according to permissions.
- Required validations must run again.
- If payroll was pending approval, the correction may require it to return to a reviewable state.
- Previous preparation and correction history must remain available.

**B. Payroll finalized but not published**

- Original finalized payroll must remain preserved.
- The system must use an authorized correction or adjustment process.
- Any new financial result must be recorded separately or linked to the original payroll.
- Required approval must be completed before applying the correction.

**C. Payroll already published**

- Original published payslips must remain preserved.
- The system must not silently replace previously published financial information.
- An approved correction must produce an identifiable corrected or supplementary financial record.
- Affected employees must be informed when their published payslip or payable amount changes.

The exact correction method for each payroll state must be established by payroll policy.

### 7. Correction States

Proposed correction states:

- **Requested:** A correction has been submitted.
- **Under Review:** An authorized reviewer is evaluating the correction.
- **Approved:** The correction has been authorized.
- **Rejected:** The correction has been rejected.
- **Applied:** The approved correction has been successfully recorded.
- **Cancelled:** The correction request has been cancelled before application, where permitted.

The system must enforce valid state transitions.

A rejected or cancelled correction must not change finalized payroll financial information.

### 8. Correction Information

Each correction record should identify:

- Organization.
- Original payroll record.
- Affected Employee Profile, where applicable.
- Payroll period.
- Correction reason.
- Correction type.
- Original financial values.
- Proposed corrected values.
- Financial difference.
- Supporting information or documents.
- Requested by.
- Reviewed or approved by.
- Applied timestamp.
- Correction status.

The exact database fields and relationships will be finalized during database design.

### 9. Approval and Permissions

The system must enforce separate permissions for:

- Requesting payroll corrections.
- Viewing correction requests.
- Reviewing corrections.
- Approving corrections.
- Rejecting corrections.
- Applying approved corrections.
- Viewing correction history.

A user with payroll correction permission must not automatically receive approval permission.

The system should define whether the person who requests a correction can approve the same correction.

Corrections affecting finalized or published payroll should require the appropriate approval according to organization policy.

### 10. Transactional Boundaries

The system must ensure:

- Original finalized payroll information is never silently overwritten.
- Correction approval and application remain consistent.
- A correction cannot be applied more than once.
- Duplicate requests are safely handled.
- Financial differences are calculated consistently.
- Related correction records and audit history are preserved.
- Failed correction application does not leave payroll in an inconsistent state.

If a correction affects multiple employee payroll records, the system must define whether it is fully atomic or supports partial application with clear failure reporting.

### 11. Notifications

Relevant notifications may be generated for:

- Correction requested.
- Correction submitted for review.
- Correction approved.
- Correction rejected.
- Correction successfully applied.
- Corrected payslip or supplementary payslip published.

Notifications may be sent to:

- Payroll administrator.
- Authorized payroll approver.
- Relevant payroll reviewers.
- Affected employees.

Employees should receive appropriate information when a correction changes their published payroll information.

Notification failure must not reverse an successfully applied correction.

### 12. Audit Events

The system should record:

- Payroll correction requested.
- Correction submitted for review.
- Correction approved.
- Correction rejected.
- Correction applied.
- Correction cancelled.
- Corrected or supplementary payslip generated.
- Corrected or supplementary payslip published.

Audit information should include:

- Organization.
- Original payroll reference.
- Correction reference.
- Affected employee.
- Actor.
- Action.
- Original and corrected financial values.
- Reason.
- Timestamp.
- Resulting correction status.

### 13. Failure Handling

The system must prevent:

- Unauthorized payroll corrections.
- Corrections against unrelated organizations.
- Corrections without documented reasons.
- Duplicate correction application.
- Corrections against invalid payroll records.
- Unapproved changes to finalized payroll.
- Inconsistent financial differences.
- Silent replacement of published payslips.

If correction application fails:

- The original payroll must remain unchanged.
- The correction must not be marked Applied.
- The failure must be recorded.
- Authorized users must be able to retry safely after resolving the issue.

### 14. Historical Behavior

The system must preserve:

- Original payroll records.
- Original finalized financial values.
- Original published payslips.
- Every correction request.
- Correction reasons and supporting information.
- Approval and rejection decisions.
- Original and corrected financial differences.
- Correction application history.
- Corrected or supplementary payslip versions.

Historical payroll information must remain explainable and traceable.

A correction must never erase the original payroll history.

### 15. Open Decisions

- Whether payroll corrections before finalization can be applied directly or always require a separate correction request.
- Whether corrections to finalized payroll always require approval.
- Whether corrections to published payroll require a supplementary payslip or a replacement version.
- Whether multiple corrections can be applied to the same payroll record.
- Whether corrections can affect an entire payroll batch or only individual employees.
- How corrections affecting previous payroll periods are handled.
- How overpayments and underpayments are handled.
- Whether corrections can change actual salary payment records, if payment tracking is supported.
- Whether a correction can be reversed after application.
- Whether employees can request payroll corrections from their dashboard.
- Whether supporting documents are mandatory for certain correction types.
- Whether the correction requester can approve their own request.
- How corrected payslips are presented alongside original payslips.

### 16. Related Documents

- WF-010: Payroll Preparation.
- WF-011: Payroll Approval and Publication.
- Payroll ERD.
- Employee Profile Data Model.
- Database Relationships and Constraints.
- Authorization Model.
- API Catalogue.
- Security Baseline.

### 17. Approval Criteria

This workflow can be approved when:

- Correction methods for each payroll state are defined.
- Original finalized payroll preservation is confirmed.
- Correction approval responsibilities are established.
- Financial differences and adjustment handling are defined.
- Duplicate correction prevention is established.
- Corrected and supplementary payslip behavior is finalized.
- Historical correction records are preserved.
- Employee notification requirements are established.


# 10. Document Workflows

## WF-013: Document Upload and Access

**Owner:** Shared Services / Organization Module

**Status:** Proposed

### 1. Purpose

Define how users upload, store, view, download, and manage documents securely.

The workflow ensures that documents are associated with the correct organization and target entity, access is permission-controlled, and document ownership and history are preserved.

Shared Services provides common file storage and processing capabilities. The owning module remains responsible for document ownership, business rules, and access authorization.

### 2. Actors

- Organization administrator.
- Authorized HR user.
- Employee.
- Authorized document manager.
- Shared file storage services.
- File validation and processing services.
- Notification services.

### 3. Preconditions

- Organization is active, where organization-owned documents are involved.
- Actor is authenticated.
- Actor has the appropriate document permission.
- Target entity exists.
- Target entity belongs to the authenticated organization.
- File satisfies configured upload requirements.
- Storage service is available.

### 4. Main Flow — Document Upload

1. Actor selects a document for upload.
2. Actor selects or identifies the document category and target entity.
3. Backend validates the actor's authentication and upload permission.
4. Backend validates the target entity and organization ownership.
5. Backend validates file size, format, extension, and content type.
6. File validation services perform applicable security checks.
7. File is uploaded to the configured storage service.
8. Storage service returns the file reference and storage information.
9. Backend creates the document metadata record.
10. Backend associates the document with its organization, owner, and target entity.
11. System applies the document's access rules.
12. System confirms successful upload to the actor.
13. Relevant users are notified when required by document policy.

### 5. Document Information and Ownership

Each document should identify:

- Document ID.
- Organization ID, where applicable.
- Target entity type.
- Target entity ID.
- Document category.
- Original filename.
- Stored filename or storage reference.
- File extension and content type.
- File size.
- Uploaded by.
- Upload timestamp.
- Document status.
- Access classification.
- Retention information, where applicable.

The system must distinguish between:

- **Document ownership:** The organization or module responsible for the document.
- **Document association:** The employee, attendance record, leave request, payroll record, or other entity to which the document belongs.
- **Document access:** Users who are permitted to view, download, or manage it.

A document associated with an employee does not automatically become accessible to every employee or administrator.

### 6. Document Categories

The system may support different document categories, including:

- Employee personal documents.
- Employment documents.
- Identity and verification documents.
- Leave supporting documents.
- Attendance supporting documents.
- Payroll documents.
- Organization documents.
- Other organization-configured categories.

Each category may have different upload requirements, access permissions, and retention rules.

The exact categories and requirements must be defined by the relevant modules.

### 7. Document Access

Before providing access to a document, the backend must:

1. Authenticate the requesting user.
2. Identify the user's organization context.
3. Verify that the document exists.
4. Verify organization ownership and target entity association.
5. Check the user's permission for the requested action.
6. Apply any additional document-specific access restrictions.
7. Provide access only if all checks succeed.

The system must support appropriate permissions for:

- Uploading documents.
- Viewing document metadata.
- Viewing documents.
- Downloading documents.
- Replacing documents, where permitted.
- Archiving documents.
- Restoring archived documents, where permitted.
- Deleting documents, where permitted.
- Managing document access.

Employees may access their own documents only where the relevant document policy permits it.

Authorized administrators and HR users may access employee documents according to their assigned permissions.

The backend must enforce access restrictions. Hiding document links in the frontend is not sufficient.

### 8. Document States

Proposed document states:

- **Uploaded:** File upload has completed, but required processing or validation may still be pending.
- **Active:** Document is available for authorized access.
- **Archived:** Document is retained but no longer available through ordinary active-document access.
- **Deleted:** Document has been marked for deletion according to applicable retention and deletion rules.

The system must define valid state transitions.

A document must not become Active if required security validation or metadata creation has failed.

Archived documents must remain subject to applicable retention and authorized access rules.

Deletion must follow the organization's retention policy and applicable legal requirements. Physical file removal and metadata deletion must be handled according to those rules.

### 9. File Validation and Security

The backend must validate:

- Maximum file size.
- Allowed file extensions.
- Allowed file formats.
- Actual file content, not only the filename or declared content type.
- File integrity.
- Storage destination.
- Organization and target entity ownership.

Security controls should include:

- Protection against malicious file uploads.
- Malware scanning where supported.
- Safe filename handling.
- Restricted storage access.
- Protection against unauthorized direct file access.
- Secure file delivery.
- Prevention of executable or prohibited file uploads according to configured policy.

Files must not be publicly accessible by default.

Temporary or signed access links may be used where supported, with appropriate expiration and authorization controls.

### 10. Permissions

The system must enforce separate permissions for:

- Document upload.
- Document viewing.
- Document download.
- Document replacement.
- Document archival.
- Document restoration.
- Document deletion.
- Document access management.

Permissions must consider the user's role, organization, target entity, and document category.

Access to sensitive employee, identity, and payroll documents must be restricted to specifically authorized users.

### 11. Transactional Boundaries

File storage and document metadata creation must be coordinated.

The system must ensure:

- A document metadata record is not marked Active without a valid stored file.
- A stored file is not left unmanaged indefinitely when metadata creation fails.
- Duplicate upload requests are handled safely.
- Document ownership and association are recorded consistently.
- Failed uploads do not create misleading document records.
- File replacement does not silently destroy the previous document when historical preservation is required.

If file storage succeeds but metadata creation fails, the system must track the uploaded file for cleanup or recovery.

If metadata creation succeeds but file storage is incomplete, the document must not become available for access.

The system should support retry and cleanup operations for incomplete uploads.

### 12. Notifications

Notifications may be generated for:

- Successful document upload.
- New document availability.
- Document replacement.
- Document archival.
- Document access changes.
- Required document submission.
- Document validation failure, where relevant.

Notifications should be sent only to relevant authorized users.

Sensitive document contents must not be included in ordinary notification messages.

Notification failure must not invalidate a successfully completed upload.

### 13. Audit Events

The system should record:

- Document upload started.
- Document uploaded.
- Document validation failed.
- Document viewed, where required.
- Document downloaded, where required.
- Document replaced.
- Document archived.
- Document restored.
- Document deleted.
- Document access permissions changed.

Audit information should include:

- Organization.
- Document reference.
- Target entity.
- Actor.
- Action.
- Timestamp.
- Result.
- Relevant failure or change details.

Access and download auditing requirements may vary by document category and sensitivity.

### 14. Failure Handling

The system must define how to handle:

- Unsupported file formats.
- Files exceeding the size limit.
- Invalid file content.
- Malware or security validation failure.
- Invalid target entity.
- Cross-organization document association.
- Unauthorized upload or access.
- Storage service failure.
- Incomplete upload.
- Metadata creation failure.
- Duplicate upload requests.
- File replacement failure.
- File retrieval failure.
- Expired temporary access links.

The system must not expose a document when authorization or ownership validation fails.

Incomplete uploads and unmanaged stored files must be recoverable or eligible for controlled cleanup.

### 15. Historical Behavior and Retention

The system must preserve applicable information about:

- Document ownership.
- Document association.
- Upload history.
- Replacement history.
- Archival history.
- Access and download history, where required.
- Retention requirements.
- Deletion events.

Replacing a document must not silently erase its previous version when historical preservation is required.

Archiving a document must not remove its historical ownership or association information.

The system must define retention and deletion behavior according to document category and applicable organizational or legal requirements.

### 16. Open Decisions

- Which document categories will be supported initially?
- What file formats and maximum file sizes are allowed?
- Which documents require malware scanning?
- Whether document replacement creates a new version or a separate document record.
- Whether employees can upload documents directly to their own profiles.
- Whether employees can access all their uploaded documents or only approved documents.
- Which administrator and HR roles can access sensitive employee documents?
- Whether documents require approval before becoming Active.
- Whether document access and downloads must always be audited or only for sensitive categories.
- What retention periods apply to each document category?
- Whether archived documents can be restored by employees or only authorized administrators.
- Under what conditions physical file deletion is permitted.
- Whether public or external document sharing will ever be supported.
- How incomplete uploads and orphaned storage files are identified and cleaned up.

### 17. Related Documents

- WF-002: Employee Onboarding and Account Activation.
- WF-003: Employee Deactivation and Termination.
- WF-005: Attendance Review and Correction.
- WF-006: Leave Application and Submission.
- WF-012: Payroll Correction.
- Employee Profile Data Model.
- Collection Catalogue.
- Database Relationships and Constraints.
- Tenant Isolation.
- Authorization Model.
- Shared Services Catalogue.
- Security Baseline.
- Operations and Deployment.

### 18. Approval Criteria

This workflow can be approved when:

- Document ownership and association rules are established.
- Upload validation and security requirements are defined.
- Access permissions are established by document category.
- File storage and metadata failure recovery are defined.
- Document states and transitions are finalized.
- Replacement and version history behavior is established.
- Retention and deletion rules are defined.
- Audit requirements are established.


## WF-014: Document Archival

**Owner:** Shared Services / Organization Module

**Status:** Proposed

### 1. Purpose

Define how documents are archived when they are no longer required for ordinary active operations.

The workflow ensures that archived documents remain securely stored, historical information is preserved, and access is controlled according to document retention and organizational policies.

Archiving a document does not mean permanently deleting it.

### 2. Actors

- Authorized organization administrator.
- Authorized HR user.
- Authorized document manager.
- Shared document management services.
- File storage services.
- Notification services.

### 3. Preconditions

- Organization is active, where organization-owned documents are involved.
- Document exists.
- Document is associated with the correct organization and target entity.
- Actor has document archival permission.
- Applicable retention rules permit archival.
- No legal, operational, or policy restriction prohibits archival.

### 4. Main Flow

1. Authorized user selects a document for archival.
2. System identifies the document and its associated entity.
3. Backend validates the actor's authentication and archival permission.
4. Backend validates document ownership and organization scope.
5. System evaluates applicable retention requirements.
6. System checks whether the document is subject to any active restriction or preservation requirement.
7. If archival is permitted, the system changes the document status to Archived.
8. System updates ordinary access according to the document's archival policy.
9. Original file and required metadata remain preserved.
10. System records archival information and audit history.
11. Relevant users are notified when required.

### 5. Archival Rules

A document may be archived when it is no longer required for ordinary active operations and applicable policies permit archival.

Examples include:

- Documents associated with terminated employees.
- Completed leave application supporting documents.
- Historical employment documents.
- Completed operational records.
- Documents associated with closed business processes.

The system must not assume that a document can be archived simply because its associated employee or business process is inactive.

Archival eligibility must consider applicable retention, legal, and operational requirements.

### 6. Document States and Transitions

Proposed document lifecycle states:

- **Active:** Document is available for ordinary authorized operations.
- **Archived:** Document is retained but removed from ordinary active operations.
- **Deleted:** Document has been marked for deletion according to applicable retention and deletion rules.

Proposed transitions:

- Active → Archived.
- Archived → Active, where restoration is permitted.
- Archived → Deleted, where deletion is permitted.

The system must prevent invalid state transitions.

Archival must not automatically cause permanent file deletion.

### 7. Access After Archival

When a document is archived:

- Ordinary active-document access is restricted.
- The document remains available to specifically authorized users when retention or operational requirements require it.
- Employees must not automatically lose access to historical documents if policy grants continued access.
- Archived documents must not be exposed through ordinary active-document listings unless explicitly requested and authorized.
- Direct file access must continue to enforce backend authorization.

The exact access rules may differ by document category.

### 8. Permissions

The system must enforce separate permissions for:

- Viewing active documents.
- Viewing archived documents.
- Archiving documents.
- Restoring archived documents.
- Managing document retention.
- Deleting documents, where permitted.

Only authorized users may archive or restore documents.

Document archival permission must not automatically grant permanent deletion permission.

Access to sensitive archived documents must remain restricted according to document category and user permissions.

### 9. Retention and Preservation

Before archival, the system must evaluate applicable retention requirements.

The system must preserve:

- Original document file.
- Document metadata.
- Organization ownership.
- Target entity association.
- Original uploader.
- Original upload timestamp.
- Previous document versions, where applicable.
- Archival timestamp.
- Actor responsible for archival.
- Applicable retention information.

Archived documents must remain protected from unauthorized modification or deletion.

The system must support retention requirements that apply after employee termination, organization closure, or completion of a business process.

### 10. Transactional Boundaries

The system must ensure:

- Document metadata and lifecycle status remain consistent.
- Access restrictions are updated successfully.
- The original file remains stored and recoverable.
- Archival history is recorded.
- Duplicate archival requests are handled safely.
- Failed archival operations do not leave inconsistent document states.

If the storage service requires a separate archival operation, metadata must not indicate successful archival until the required storage operation is confirmed.

If archival involves only metadata and access changes, the system must preserve the original file in its existing secure storage location.

### 11. Notifications

Notifications may be generated for:

- Document archived.
- Document restored.
- Document approaching a retention deadline.
- Archival blocked by a retention or preservation restriction.

Relevant organization administrators, HR users, or document managers should receive notifications according to organizational policy.

Notification failure must not reverse a successfully completed archival operation.

### 12. Audit Events

The system should record:

- Document archival requested.
- Document archived.
- Document archival blocked.
- Document restoration requested.
- Document restored.
- Document deletion authorized or completed, where supported.

Audit information should include:

- Organization.
- Document reference.
- Target entity.
- Actor.
- Action.
- Previous and resulting document states.
- Reason for archival or restoration.
- Timestamp.
- Relevant retention or restriction information.

### 13. Failure Handling

The system must define how to handle:

- Unauthorized archival requests.
- Cross-organization document access.
- Missing documents.
- Invalid document states.
- Retention restrictions.
- Legal or operational preservation restrictions.
- Storage service failure.
- Metadata update failure.
- Access restriction failure.
- Duplicate archival requests.
- Restoration failure.

The system must prevent archival when applicable retention or preservation rules prohibit it.

If an archival operation fails, the document must remain in its previous valid state.

The system must not delete or make the original document inaccessible because an archival operation partially failed.

### 14. Historical Behavior

The system must preserve:

- Original document information.
- Original ownership and association.
- Previous document versions, where applicable.
- Archival and restoration history.
- Actor responsible for each operation.
- Applicable retention information.
- Relevant access and audit records.

Restoring an archived document must not erase its previous archival history.

Archiving must not rewrite historical employee, attendance, leave, payroll, or other business records associated with the document.

### 15. Open Decisions

- Whether archival is automatic, manual, or both.
- Which document categories can be archived automatically.
- Whether employee termination triggers archival evaluation for associated documents.
- Whether documents can be archived individually or in bulk.
- Whether archived documents remain accessible to employees.
- Which roles can restore archived documents.
- Whether archived documents can be modified or replaced.
- Whether archival involves physical movement to separate storage or only metadata and access changes.
- How retention periods are calculated.
- How legal holds and other preservation restrictions are managed.
- Whether documents can be permanently deleted after retention expires.
- Who can authorize permanent deletion.
- Whether users receive notifications before archival or deletion.

### 16. Related Documents

- WF-003: Employee Deactivation and Termination.
- WF-013: Document Upload and Access.
- Employee Profile Data Model.
- Collection Catalogue.
- Database Relationships and Constraints.
- Tenant Isolation.
- Authorization Model.
- Shared Services Catalogue.
- Security Baseline.
- Operations and Deployment.

### 17. Approval Criteria

This workflow can be approved when:

- Archival eligibility rules are established.
- Document lifecycle states and transitions are finalized.
- Access behavior after archival is defined.
- Retention and preservation requirements are established.
- Restoration permissions and behavior are defined.
- Storage and metadata consistency requirements are established.
- Archival history and audit requirements are confirmed.
- Permanent deletion is clearly separated from archival.


# 11. Organization Lifecycle Workflows

## WF-015: Organization Suspension and Reactivation

**Owner:** Platform Module

**Status:** Proposed

### 1. Purpose

Define how authorized platform users suspend and reactivate organizations according to platform-level policies.

The workflow ensures that organization access can be restricted or restored safely while preserving organization data, employee records, attendance, leave, payroll, documents, and historical information.

Organization suspension is a platform-level operation. It is separate from employee suspension, employee termination, and organization deletion.

### 2. Actors

- Platform owner.
- Authorized platform administrator.
- Authorized platform support user, where permitted.
- Platform services.
- Organization services.
- Notification services.

### 3. Preconditions

- Organization exists.
- Actor is authenticated through a platform account.
- Actor has the appropriate platform permission.
- Organization's current lifecycle status allows the requested operation.
- Suspension or reactivation reason is documented where required.
- The requested operation complies with applicable platform policies.

### 4. Main Flow — Organization Suspension

1. Authorized platform user selects an organization.
2. System displays relevant organization information and current lifecycle status.
3. User initiates organization suspension.
4. User provides a suspension reason and any required supporting information.
5. Backend validates platform permissions and organization status.
6. System confirms that suspension is permitted.
7. Organization lifecycle status changes from Active to Suspended.
8. System applies organization-level access restrictions.
9. Existing organization sessions are revoked or invalidated.
10. New organization login and authenticated operations are blocked.
11. Organization data remains preserved.
12. Relevant platform and organization users are notified.
13. System records the suspension event in audit history.

### 5. Main Flow — Organization Reactivation

1. Authorized platform user selects a suspended organization.
2. System displays the current suspension status and relevant history.
3. User initiates reactivation.
4. User provides a reactivation reason where required.
5. Backend validates platform permissions and organization status.
6. System checks whether reactivation requirements are satisfied.
7. Organization lifecycle status changes from Suspended to Active.
8. Organization access is restored according to its existing configuration.
9. Relevant organization administrators are notified.
10. System records the reactivation event in audit history.

Reactivation must not automatically restore previously revoked sessions. Users must authenticate again.

### 6. Organization Lifecycle States

Proposed organization lifecycle states:

- **Pending Activation:** Organization has been created but has not completed required activation.
- **Active:** Organization can use the platform according to its subscription and permissions.
- **Suspended:** Organization access is restricted by a platform-level action.
- **Closed:** Organization has permanently stopped operating on the platform, subject to applicable closure and retention policies.

The system must define valid state transitions.

Proposed transitions:

- Pending Activation → Active.
- Active → Suspended.
- Suspended → Active.
- Active → Closed, where authorized.
- Suspended → Closed, where authorized.

A Closed organization must not be reactivated through the ordinary reactivation process unless an explicitly approved recovery process is defined.

### 7. Access Restrictions During Suspension

When an organization is suspended:

- Organization users cannot log in.
- Existing organization sessions are revoked or invalidated.
- Organization-level authenticated API operations are blocked.
- Employee dashboards and organization administration dashboards become inaccessible.
- Organization background operations that perform business actions must be stopped or restricted according to platform policy.
- Organization-owned data remains preserved.
- Platform administrators retain permitted platform-level access for support and management.

The backend must enforce suspension restrictions. Frontend restrictions alone are insufficient.

Suspension must not grant platform administrators unrestricted access to sensitive organization data.

### 8. Reactivation Behavior

When an organization is reactivated:

- Organization lifecycle status becomes Active.
- Organization authentication becomes available again.
- Previously valid organization configurations remain preserved.
- Organization users can authenticate again.
- Previously revoked sessions remain invalid.
- Background operations resume only according to approved recovery rules.
- Existing employee employment statuses and account statuses remain unchanged.

Reactivation must not automatically activate suspended or terminated employee accounts.

### 9. Permissions

The system must enforce separate platform permissions for:

- Viewing organization lifecycle status.
- Suspending organizations.
- Reactivating organizations.
- Viewing suspension history.
- Managing organization closure, where supported.

Organization administrators must not be able to override platform-level organization suspension.

Platform support users must only perform suspension or reactivation when explicitly granted the relevant permission.

Platform authorization must remain separate from organization-level authorization.

### 10. Transactional Boundaries

The system must ensure:

- Organization status changes are recorded consistently.
- Mandatory access restrictions take effect immediately after successful suspension.
- Existing organization sessions cannot continue using protected operations.
- Concurrent suspension and reactivation requests are handled safely.
- Duplicate status-change requests are handled idempotently.
- Audit records are preserved.
- Notification failures do not reverse successful status changes.

If access restriction cannot be applied completely, the organization must not be treated as successfully suspended.

The system must define how distributed services, cached permissions, active sessions, and background workers recognize organization lifecycle changes.

### 11. Notifications

Relevant notifications may be generated for:

- Organization suspension.
- Organization reactivation.
- Suspension reason or policy reference.
- Reactivation confirmation.
- Failed suspension or reactivation, where appropriate.

Notifications may be sent to:

- Platform owner.
- Relevant platform administrators.
- Organization owner.
- Authorized organization administrators.

Notification content must not expose unnecessary sensitive platform or organization information.

Notification delivery failure must not reverse a successful lifecycle operation.

### 12. Audit Events

The system should record:

- Organization suspension requested.
- Organization suspended.
- Organization reactivation requested.
- Organization reactivated.
- Organization suspension or reactivation failed.
- Organization closure, where supported.

Audit information should include:

- Organization ID.
- Previous lifecycle status.
- New lifecycle status.
- Actor platform account.
- Action.
- Reason.
- Timestamp.
- Relevant policy or reference information.
- Operation result.

Audit records must be protected from unauthorized modification or deletion.

### 13. Failure Handling

The system must define how to handle:

- Unauthorized suspension or reactivation.
- Organization not found.
- Invalid lifecycle transition.
- Missing required reason.
- Concurrent lifecycle changes.
- Session revocation failure.
- Cached authorization state not being updated.
- Background operation restriction failure.
- Notification delivery failure.
- Partial service failure during reactivation.

The system must not report successful suspension while organization access remains available through protected operations.

If reactivation fails, the organization must remain in its previous valid lifecycle state until the required recovery steps succeed.

### 14. Historical Behavior and Data Preservation

Organization suspension or reactivation must not delete or rewrite:

- Organization profile and configuration.
- Employee profiles.
- Organization accounts.
- Attendance records.
- Leave records and balances.
- Payroll records and payslips.
- Documents and document history.
- Schedule assignments.
- Audit records.
- Subscription and billing history.

Historical business records must remain preserved according to applicable retention policies.

Suspension must not automatically change employee employment statuses or terminate employment relationships.

### 15. Open Decisions

- Whether suspension can be temporary or indefinite.
- Which platform-level conditions can trigger suspension.
- Whether suspension requires approval from the platform owner.
- Whether the organization receives a warning before suspension.
- Whether suspension reasons must follow predefined categories.
- Whether organization users can access read-only information during suspension.
- Which background operations must stop immediately.
- Whether pending payroll or other financial operations require special handling.
- Whether subscription expiry automatically suspends an organization or uses a separate lifecycle process.
- Whether organizations can appeal or request reactivation.
- What conditions must be satisfied before reactivation.
- Whether reactivation requires platform owner approval.
- Whether a Closed organization can ever be restored.
- Whether organization data retention or export is required after closure.

### 16. Related Documents

- System Context.
- Identity Model.
- Authentication.
- Authorization Model.
- Tenant Isolation.
- Organization ERD.
- Collection Catalogue.
- Shared Services Catalogue.
- WF-001: Organization Creation and Activation.
- WF-002: Employee Onboarding and Account Activation.
- WF-003: Employee Deactivation and Termination.
- WF-016: Subscription Lifecycle.
- Security Baseline.
- Operations and Deployment.

### 17. Approval Criteria

This workflow can be approved when:

- Organization lifecycle states and transitions are finalized.
- Suspension and reactivation permissions are established.
- Mandatory access restrictions are defined.
- Session and background operation handling is established.
- Reactivation requirements are defined.
- Data preservation requirements are confirmed.
- Suspension and reactivation audit requirements are established.
- The relationship between organization suspension and subscription lifecycle is clarified.


## WF-016: Subscription Lifecycle

**Owner:** Platform Module

**Status:** Proposed

### 1. Purpose

Define how an organization's subscription is created, activated, renewed, changed, suspended, expired, or cancelled.

The workflow ensures that subscription periods, selected plans, billing information, payment events, and subscription history are managed consistently.

Subscription status and organization lifecycle status are separate concepts. A subscription status change must not automatically change organization access unless an explicitly approved platform policy requires it.

### 2. Actors

- Platform owner.
- Authorized platform administrator.
- Authorized billing administrator.
- Organization owner.
- Authorized organization administrator.
- Subscription management services.
- Billing services.
- External payment provider, if applicable.
- Notification services.

### 3. Preconditions

- Organization exists.
- Subscription plan exists and is available.
- Actor has the appropriate subscription management permission.
- Subscription information is valid.
- Applicable pricing and billing rules are available.
- Payment provider is configured, if external payment processing is required.

### 4. Main Flow — Subscription Creation and Activation

1. Authorized platform user selects an organization.
2. User selects an available subscription plan.
3. System identifies the applicable subscription period and billing rules.
4. System records the subscription information.
5. System determines whether payment or another activation condition is required.
6. If payment is required, the system initiates the applicable payment process.
7. Payment or activation conditions are verified.
8. Subscription status changes to Active when activation requirements are satisfied.
9. System records the subscription start date and applicable renewal or expiration date.
10. Organization receives access according to its subscription entitlements and organization lifecycle status.
11. Relevant platform and organization users are notified.

A subscription must not become Active merely because a payment request was initiated. Required activation conditions must first be satisfied.

### 5. Subscription Information

Each subscription should identify:

- Subscription ID.
- Organization ID.
- Subscription plan.
- Subscription status.
- Subscription start date.
- Current subscription period.
- Next renewal date, where applicable.
- Expiration date, where applicable.
- Billing frequency.
- Applicable plan price.
- Currency.
- Payment status, where applicable.
- Creation timestamp.
- Last modification timestamp.

The system must preserve the plan and pricing information applicable to each subscription period.

The exact database fields and billing structure will be finalized during database design.

### 6. Subscription States

Proposed subscription states:

- **Pending Activation:** Subscription has been created but activation requirements are incomplete.
- **Trial:** Organization is using a time-limited trial subscription.
- **Active:** Subscription is currently active.
- **Past Due:** Required payment has not been received by the applicable due date.
- **Suspended:** Subscription benefits have been restricted according to platform policy.
- **Expired:** Subscription period has ended without a successful renewal.
- **Cancelled:** Subscription has been cancelled according to the applicable cancellation policy.

The system must enforce valid state transitions.

Proposed transitions include:

- Pending Activation → Active.
- Pending Activation → Cancelled.
- Pending Activation → Expired.
- Trial → Active.
- Trial → Expired.
- Trial → Cancelled.
- Active → Past Due.
- Active → Cancelled.
- Active → Expired.
- Past Due → Active, after successful recovery.
- Past Due → Suspended.
- Past Due → Cancelled.
- Past Due → Expired.
- Suspended → Active, after approved recovery.
- Suspended → Cancelled.
- Suspended → Expired.

The exact transition rules, grace periods, and recovery conditions must be defined by subscription policy.

### 7. Subscription Renewal

The system must support subscription renewal according to the applicable billing period.

Main renewal flow:

1. System identifies subscriptions approaching their renewal dates.
2. System evaluates renewal eligibility.
3. System calculates the applicable renewal amount.
4. System initiates payment or the configured renewal process.
5. System verifies the renewal result.
6. If renewal succeeds, the subscription period is extended.
7. Subscription status remains or becomes Active.
8. Next renewal and expiration dates are updated.
9. Subscription history is recorded.
10. Relevant users are notified.

A failed renewal must not extend the subscription period unless an explicitly approved billing rule allows it.

Repeated renewal requests must not create duplicate subscription periods or duplicate charges.

### 8. Plan Changes

Authorized users may change an organization's subscription plan according to platform policy.

Possible changes include:

- Upgrading to a higher plan.
- Downgrading to a lower plan.
- Changing billing frequency.
- Changing applicable subscription features or limits.

When a plan changes, the system must:

- Validate the new plan.
- Record the previous and new plans.
- Determine when the change becomes effective.
- Apply applicable pricing rules.
- Handle any required additional payment or credit.
- Update subscription entitlements at the appropriate time.
- Preserve previous subscription and plan history.

The system must not silently rewrite historical subscription pricing or entitlements.

### 9. Payment Management

If external payment processing is supported, the system must handle payment events separately from subscription lifecycle events.

Payment-related information may include:

- Payment reference.
- Subscription reference.
- Organization reference.
- Amount.
- Currency.
- Payment method or provider.
- Payment status.
- Provider transaction reference.
- Payment timestamp.
- Failure reason, where available.

Payment states should be defined separately from subscription states.

For example, a failed payment may result in a subscription becoming Past Due, but the payment record and subscription record must remain distinct.

The system must verify payment results through trusted provider responses or approved verification mechanisms.

### 10. Subscription Cancellation

Authorized users may request subscription cancellation according to platform policy.

The cancellation process must define:

- Who can request cancellation.
- Whether cancellation takes effect immediately or at the end of the current subscription period.
- Whether cancellation can be reversed before its effective date.
- Whether refunds or credits are applicable.
- What happens to unused subscription time.
- What happens to organization access after cancellation.

Cancellation must preserve subscription and payment history.

A cancelled subscription must not automatically delete the organization or its business records.

### 11. Subscription Permissions

The system must enforce separate permissions for:

- Viewing subscription plans.
- Creating subscription plans.
- Modifying subscription plans.
- Deactivating subscription plans.
- Assigning subscriptions.
- Viewing organization subscriptions.
- Changing subscription plans.
- Managing subscription renewals.
- Suspending subscriptions.
- Reactivating subscriptions.
- Cancelling subscriptions.
- Viewing billing and payment history.

Platform-level subscription management permissions must remain separate from organization-level permissions.

Organization administrators may manage their own subscription only when the platform explicitly grants that capability.

Organization users must not be able to modify another organization's subscription.

### 12. Subscription and Organization Access

Subscription status and organization lifecycle status must be evaluated separately.

The platform must define how subscription status affects organization access.

Proposed behavior:

- Active subscription: Organization may use the features included in its plan, subject to organization lifecycle status.
- Trial subscription: Organization may use permitted trial features until the trial conditions expire.
- Past Due subscription: Organization access follows the configured payment grace policy.
- Suspended subscription: Subscription benefits are restricted according to platform policy.
- Expired subscription: Access to paid features is restricted according to platform policy.
- Cancelled subscription: Access follows the cancellation effective date and applicable policy.

A subscription becoming Past Due must not automatically suspend the organization unless the configured grace and suspension rules require it.

If subscription policy requires organization suspension, the platform must use the organization lifecycle process defined in WF-015.

Reactivating a subscription must not automatically reactivate an organization that remains independently suspended.

### 13. Transactional Boundaries

The system must ensure:

- Subscription creation is consistent.
- Subscription period updates are protected against duplication.
- Plan changes are recorded accurately.
- Payment events are linked to the correct subscription.
- Duplicate payment provider callbacks are handled idempotently.
- Failed payment operations do not incorrectly activate subscriptions.
- Subscription status changes are recorded reliably.
- Organization access reflects the applicable subscription and organization statuses.
- Concurrent renewal, cancellation, and plan-change requests are handled safely.

Payment processing and subscription status updates must not depend on a single unprotected request.

The system must support safe recovery when a payment succeeds but the corresponding subscription update fails.

### 14. Notifications

Relevant notifications may be generated for:

- Subscription created.
- Subscription activated.
- Trial started.
- Trial approaching expiration.
- Subscription approaching renewal.
- Renewal successful.
- Renewal failed.
- Payment overdue.
- Subscription plan changed.
- Subscription suspended.
- Subscription reactivated.
- Subscription cancelled.
- Subscription expired.

Notifications may be sent to:

- Organization owner.
- Authorized organization billing administrator.
- Relevant platform administrators.

Notification delivery failure must not reverse a successfully completed subscription operation.

### 15. Audit Events

The system should record:

- Subscription created.
- Subscription activated.
- Trial started.
- Subscription renewed.
- Renewal failed.
- Subscription plan changed.
- Subscription marked Past Due.
- Subscription suspended.
- Subscription reactivated.
- Subscription cancelled.
- Subscription expired.
- Payment received or confirmed.
- Payment failed.
- Subscription period changed.

Audit information should include:

- Organization.
- Subscription reference.
- Previous and new subscription status.
- Previous and new plan, where applicable.
- Actor or initiating process.
- Action.
- Reason or policy reference.
- Relevant payment reference.
- Timestamp.
- Operation result.

Audit records must be protected against unauthorized modification or deletion.

### 16. Failure Handling

The system must define how to handle:

- Invalid or unavailable subscription plans.
- Invalid subscription periods.
- Payment provider unavailability.
- Failed payments.
- Delayed payment confirmation.
- Duplicate payment callbacks.
- Successful payment with failed subscription update.
- Renewal failures.
- Duplicate renewal attempts.
- Concurrent plan changes and renewals.
- Cancellation during renewal processing.
- Incorrect subscription status transitions.
- Notification delivery failures.
- Subscription access restrictions not being applied correctly.

The system must not mark a subscription Active based solely on an unverified payment request.

Failed operations must be recoverable without creating duplicate charges, subscription periods, or payment records.

### 17. Historical Behavior

The system must preserve:

- Subscription creation history.
- Previous subscription plans.
- Plan pricing applicable to each period.
- Subscription start and end dates.
- Renewal history.
- Plan change history.
- Cancellation history.
- Suspension and reactivation history.
- Payment records and provider references.
- Applicable subscription entitlements.
- Audit information.

Changes to current subscription plans must not silently change historical subscription records.

Subscription cancellation, expiration, or suspension must not automatically delete organization data.

Historical billing and subscription information must remain available to authorized platform users according to retention policies.

### 18. Open Decisions

- Whether the platform supports free, trial, and paid subscription plans.
- Whether subscription periods are monthly, yearly, or configurable.
- Whether subscriptions are assigned manually or purchased by organizations.
- Whether external payment providers are required.
- Which payment providers and payment methods will be supported.
- Whether invoices and receipts are required.
- Whether failed payments receive a grace period and its duration.
- What happens when a grace period ends.
- Whether subscription suspension automatically triggers organization suspension.
- Whether plan upgrades take effect immediately or at the next renewal.
- Whether plan downgrades take effect immediately or at the next renewal.
- How prorated charges and credits are calculated.
- Whether cancellations take effect immediately or at the end of the current period.
- Whether refunds are supported.
- Whether suspended subscriptions can be reactivated.
- Whether expired or cancelled subscriptions can be renewed or require a new subscription.
- Whether an organization can have multiple subscriptions.
- Whether subscription plan limits and features are enforced automatically.
- What organization data access remains available after subscription expiration or cancellation.
- How payment disputes, refunds, and chargebacks are handled.

### 19. Related Documents

- System Context.
- Module Catalogue.
- Identity Model.
- Authorization Model.
- Tenant Isolation.
- Organization ERD.
- Collection Catalogue.
- Database Relationships and Constraints.
- WF-001: Organization Creation and Activation.
- WF-015: Organization Suspension and Reactivation.
- Shared Services Catalogue.
- Security Baseline.
- Operations and Deployment.

### 20. Approval Criteria

This workflow can be approved when:

- Subscription plans and billing periods are defined.
- Subscription lifecycle states and transitions are finalized.
- Payment handling and verification rules are established.
- Renewal and failed-payment recovery behavior is defined.
- Plan-change and cancellation rules are established.
- Subscription and organization lifecycle responsibilities are separated.
- Subscription-related access restrictions are defined.
- Duplicate payment and renewal prevention is established.
- Subscription, plan, and payment history preservation is confirmed.

## 12. State Machine Standards

Every workflow that changes the status of a business entity must document its state machine.

A state machine must define:

- Initial state.
- Available states.
- Allowed transitions.
- Actor permitted to perform each transition.
- Conditions required for each transition.
- Invalid transitions.
- Terminal states.
- Reopening or correction behavior, if supported.

Example conceptual representation:

```mermaid
stateDiagram-v2
    [*] --> Pending
    Pending --> Approved
    Pending --> Rejected
    Approved --> Cancelled
    Rejected --> [*]
    Cancelled --> [*]
```

This example is illustrative only. It is not an approved leave workflow state machine.

A workflow must never allow arbitrary status changes without validating the current state and actor permissions.

---

## 13. Transactional Boundaries

Every workflow must identify which operations must succeed or fail together.

For example, employee onboarding may require:

- Employee profile creation.
- Organization account creation.
- Account-to-employee association.
- Required onboarding records.

These changes must maintain database consistency.

Other operations, such as email delivery or external notifications, may happen asynchronously.

The workflow specification must define:

- Operations requiring database transactions.
- Operations allowed to execute asynchronously.
- What happens when an external service fails.
- Retry behavior.
- Duplicate execution prevention.
- Recovery and reconciliation procedures.

A notification failure must not automatically undo a successfully completed business operation unless the workflow explicitly requires that behavior.

---

## 14. Notification Requirements

Every workflow must identify:

- Who receives notifications.
- Which event triggers each notification.
- Which notification channel is used.
- Whether delivery is mandatory or best effort.
- Whether delivery can be retried.
- How duplicate notifications are prevented.
- What happens when delivery fails.

Notifications must not be treated as proof that the underlying business operation succeeded.

The system's database state remains authoritative.

---

## 15. Audit Event Requirements

Important business operations must produce appropriate audit events.

Audit records should identify:

- Actor.
- Organization context, where applicable.
- Action performed.
- Target entity.
- Relevant event details.
- Timestamp.
- Request or correlation ID, where available.
- Outcome.

Examples:

- Employee created.
- Employee terminated.
- Attendance corrected.
- Leave approved.
- Payroll finalized.
- Organization suspended.
- Subscription changed.

Audit records must not expose passwords, tokens, or other sensitive authentication information.

---

## 16. Failure Handling Requirements

Every workflow must document possible failures and recovery behavior.

Consider:

- Invalid input.
- Missing required information.
- Unauthorized operation.
- Invalid resource ownership.
- Invalid workflow state.
- Duplicate operation.
- Database transaction failure.
- External service failure.
- Notification delivery failure.
- Background job failure.
- Concurrent requests.
- Partial completion.

For each failure, define:

1. Whether the operation is rejected.
2. Whether previous database changes are rolled back.
3. Whether a retry is allowed.
4. Whether manual intervention is required.
5. Whether an audit event is generated.
6. Whether affected actors must be notified.

---

## 17. Historical Data Requirements

Every workflow must identify which information must remain available after completion.

Historical records may include:

- Original values.
- Previous and new values.
- Actor and reviewer information.
- Effective dates.
- Approval decisions.
- Reasons and comments.
- Timestamps.
- Relevant policy or configuration snapshots.
- Correction and cancellation history.

Completed or finalized operations must not be silently rewritten.

Historical preservation must follow the database relationship and lifecycle rules.

---

## 18. Workflow Specification Template

Use this template when fully documenting an individual workflow.

### Workflow ID: WF-XXX

**Workflow name:** TBD

**Owner module:** TBD

**Purpose:** TBD

**Actors:**
- TBD

**Tenant scope:** Platform / Organization / Shared

**Preconditions:**
- TBD

**Trigger:** TBD

**Main flow:**
1. TBD

**Alternative flows:**
- TBD

**State machine:**
- Initial state:
- Available states:
- Allowed transitions:
- Invalid transitions:
- Terminal states:

**Permissions:**
- TBD

**Resource ownership checks:**
- TBD

**Related entities:**
- TBD

**Transactional boundaries:**
- TBD

**Notifications:**
- TBD

**Audit events:**
- TBD

**Failure handling:**
- TBD

**Retry and recovery:**
- TBD

**Historical behavior:**
- TBD

**Related API endpoints:**
- TBD

**Related frontend screens:**
- TBD

**Status:** Proposed

**Decision notes:** TBD

---

## 19. Workflow Status Definitions

| Status | Meaning |
|---|---|
| Proposed | Workflow identified but not fully specified |
| Under Review | Workflow details are being reviewed |
| Approved | Business rules and workflow specification accepted |
| Deferred | Intentionally postponed |
| Rejected | Workflow is not required or has been replaced |
| Implemented | Approved workflow has been implemented |
| Verified | Implementation has been checked against the approved specification |

A workflow must not be implemented before its required business rules and state transitions are approved.

---

## 20. Related Architecture Documents

Workflow specifications must remain consistent with:

- `00-foundation/architecture-charter.md`
- `01-system-architecture/module-catalogue.md`
- `01-system-architecture/module-boundaries-and-dependencies.md`
- `02-identity-and-access/identity-model.md`
- `02-identity-and-access/authorization-model.md`
- `03-multi-tenancy/tenant-isolation.md`
- `04-database/collection-catalogue.md`
- `04-database/relationships-and-constraints.md`
- `05-api/api-standards.md`
- `05-api/api-catalogue.md`

---

## 21. Open Architecture Decisions

The following decisions must be resolved during workflow modeling:

- Exact organization activation conditions.
- Employee onboarding and invitation expiration rules.
- Employee account and employment status transitions.
- Employee termination and access-revocation behavior.
- Attendance states and correction rules.
- Leave approval hierarchy and cancellation rules.
- Schedule assignment history and conflict handling.
- Payroll approval hierarchy and finalization rules.
- Payroll correction and adjustment behavior.
- Document retention and archival rules.
- Organization suspension effects on active sessions and background jobs.
- Subscription states, renewal, expiration, and payment handling.
- Notification delivery and retry strategy.
- Audit event retention requirements.
- Transactional and asynchronous processing boundaries.

---

## 22. Approval Criteria

This document can be considered ready for approval when:

- All major business workflows have been identified.
- Every workflow has a clearly assigned owner.
- Actors and preconditions are defined.
- State machines and permitted transitions are documented.
- Required permissions are identified.
- Tenant and resource ownership rules are clear.
- Transactional boundaries are defined.
- Notifications and audit events are identified.
- Failure and recovery behavior is documented.
- Historical preservation requirements are clear.
- Related entities and APIs are consistent with the architecture.
- No unresolved critical workflow conflicts remain.

**Final Status:** Draft — initial workflow inventory and specifications require business review before approval.
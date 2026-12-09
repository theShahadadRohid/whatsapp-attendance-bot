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

## WF-002: Employee Onboarding and Invitation Activation

**Owner:** Organization Module

**Purpose:** Create an employee profile and establish the employee's organization account.

**Potential actors:**
- Organization administrator.
- Authorized HR user.
- Employee.
- Identity services.

**Preconditions:**
- Organization is active.
- Actor has employee creation permission.
- Employee information is valid.
- Employee identifier is available within the organization.
- Required onboarding information is provided.

**Main flow to define:**
1. Authorized user initiates employee onboarding.
2. System validates employee information.
3. Employee profile is created.
4. Organization account is created or prepared.
5. Employee profile is associated with exactly one organization account.
6. Invitation is generated.
7. Invitation is delivered.
8. Employee accepts the invitation.
9. Employee establishes account credentials.
10. Account becomes active.
11. Employee can access permitted self-service features.

**Important architecture rules:**
- Employee registration is not public self-registration.
- Employee account creation happens through organization onboarding.
- Each organization account belongs to exactly one organization.
- Each employee profile belongs to exactly one organization.
- Each employee profile is associated with exactly one organization account.
- A person working for multiple organizations requires separate accounts and employee profiles.

**State machine:** Employee employment status and account activation status must be modeled separately.

**Permissions:** Employee creation, invitation management, and account activation permissions.

**Transactional boundaries:** Employee profile and account creation must maintain referential consistency. Invitation delivery should not cause an otherwise valid employee record to be lost.

**Notifications:** Employee invitation and relevant administrator confirmation.

**Audit events:** Employee created, account prepared, invitation issued, invitation accepted, account activated.

**Failure handling:** Define behavior for duplicate employee identifiers, duplicate organization account emails, expired invitations, and delivery failures.

**Historical behavior:** Preserve onboarding and invitation history.

**Status:** Proposed.

---

## WF-003: Employee Deactivation and Termination

**Owner:** Organization Module

**Purpose:** Manage the end or suspension of an employee's employment or access.

**Potential actors:**
- Authorized organization administrator.
- HR user.
- System services.

**Preconditions:**
- Employee belongs to the authenticated organization.
- Actor has appropriate permission.
- Employee's current status allows the requested operation.

**Main flow to define:**
1. Authorized user selects an employee.
2. System validates ownership and permissions.
3. User chooses the appropriate employment action.
4. Effective date and required information are recorded.
5. Employment status is updated.
6. Relevant organization account access is evaluated and updated.
7. Relevant notifications are generated.
8. Historical records are preserved.

**Important distinction:**

Account suspension and employment termination are separate concepts.

Changing employment status must not automatically delete or rewrite the employee's historical records.

**State machine:** Employment status and organization account status must remain separate.

**Permissions:** Employee status management and termination permissions.

**Transactional boundaries:** Employment status and associated mandatory changes must remain consistent.

**Notifications:** Employee and relevant organization administrators.

**Audit events:** Employee deactivated, employment suspended, employment terminated, access changed.

**Failure handling:** Prevent unauthorized termination and invalid status transitions.

**Historical behavior:** Preserve attendance, leave, payroll, documents, and employment history according to retention rules.

**Status:** Proposed.

---

# 6. Attendance Workflows

## WF-004: Attendance Check-in and Check-out

**Owner:** Organization Module

**Purpose:** Record an employee's attendance activity.

**Potential actors:**
- Employee.
- Attendance services.
- Background processing services.

**Preconditions:**
- Organization is active.
- Employee account is active.
- Employee has an eligible employment status.
- Applicable attendance policy and schedule are available.
- The requested operation is permitted.

**Main flow to define:**
1. Employee initiates check-in or check-out.
2. System authenticates the organization account.
3. System resolves the employee profile.
4. System loads the applicable attendance rules.
5. System validates the submitted attendance information.
6. System evaluates the operation.
7. Attendance record is created or updated according to the approved rules.
8. Relevant result is returned to the employee.

**State machine:** Attendance states and check-in/check-out transitions must be defined.

**Permissions:** Employee attendance check-in and check-out permissions.

**Transactional boundaries:** Duplicate or conflicting attendance operations must be prevented.

**Notifications:** Relevant attendance notifications where required.

**Audit events:** Check-in, check-out, automatic checkout, rejected attendance operation.

**Failure handling:** Define handling for duplicate requests, invalid location, missing check-in, unavailable location services, and network failures.

**Historical behavior:** Preserve recorded attendance timestamps and applicable historical policy information.

**Status:** Proposed.

---

## WF-005: Attendance Review and Correction

**Owner:** Organization Module

**Purpose:** Review attendance problems and process permitted corrections.

**Potential actors:**
- Employee.
- Authorized attendance reviewer.
- Organization administrator.

**Preconditions:**
- Attendance record exists.
- Actor has the appropriate permission.
- Correction request or review reason is valid.

**Main flow to define:**
1. Employee or authorized reviewer identifies an attendance issue.
2. A correction request or review record is created.
3. Reviewer examines the information.
4. Reviewer approves, rejects, or requests additional information according to policy.
5. Approved correction is applied.
6. Review history is preserved.

**State machine:** Review states and correction states must be defined.

**Permissions:** Attendance review, adjustment request, and correction permissions.

**Transactional boundaries:** The correction and its associated review outcome must remain consistent.

**Notifications:** Employee and relevant reviewer.

**Audit events:** Review submitted, approved, rejected, correction applied.

**Failure handling:** Prevent conflicting corrections and unauthorized modification of finalized records.

**Historical behavior:** Preserve the original attendance information and correction history.

**Status:** Proposed.

---

# 7. Leave Workflows

## WF-006: Leave Application and Submission

**Owner:** Organization Module

**Purpose:** Allow employees to submit leave requests.

**Potential actors:**
- Employee.
- Leave management services.

**Preconditions:**
- Employee is eligible to request leave.
- Applicable leave type and policy exist.
- Requested dates are valid.
- Required information is provided.

**Main flow to define:**
1. Employee selects a leave type.
2. Employee provides requested dates and information.
3. System validates the request.
4. System evaluates applicable leave rules.
5. Leave request is created.
6. Request is submitted for review.
7. Relevant reviewer is notified.

**State machine:** Draft and submitted states, if supported, must be defined.

**Permissions:** Employee leave request submission.

**Transactional boundaries:** Request creation and required workflow records must remain consistent.

**Notifications:** Assigned reviewer and employee confirmation.

**Audit events:** Leave request created and submitted.

**Failure handling:** Prevent invalid dates, prohibited overlaps, and duplicate submissions.

**Historical behavior:** Preserve submitted request details and policy context where required.

**Status:** Proposed.

---

## WF-007: Leave Approval and Rejection

**Owner:** Organization Module

**Purpose:** Allow authorized reviewers to decide employee leave requests.

**Potential actors:**
- Authorized leave reviewer.
- Organization administrator.
- Employee.

**Preconditions:**
- Leave request exists.
- Request is in a reviewable state.
- Actor has the required permission.
- Actor is authorized to review the request.

**Main flow to define:**
1. Reviewer opens a pending leave request.
2. System validates reviewer permissions.
3. Reviewer approves or rejects the request.
4. System validates that the request is still reviewable.
5. Decision and relevant information are recorded.
6. Leave balance and other related records are updated according to policy.
7. Employee is notified.

**State machine:** Pending, approved, and rejected states, with any additional states defined during domain modeling.

**Permissions:** Leave approval and rejection permissions.

**Transactional boundaries:** The decision and mandatory balance changes must remain consistent.

**Notifications:** Employee and relevant organization users.

**Audit events:** Approval, rejection, reviewer identity, decision timestamp, reason where applicable.

**Failure handling:** Prevent duplicate decisions, conflicting approvals, and invalid balance updates.

**Historical behavior:** Preserve decision history and the information used during approval.

**Status:** Proposed.

---

## WF-008: Leave Cancellation

**Owner:** Organization Module

**Purpose:** Handle cancellation of submitted or approved leave requests.

**Potential actors:**
- Employee.
- Authorized leave reviewer.
- Organization administrator.

**Preconditions:**
- Leave request exists.
- Current state allows the requested cancellation.
- Actor has the required permission.

**Main flow to define:**
1. Employee or authorized user initiates cancellation.
2. System validates the current request state.
3. System evaluates applicable cancellation rules.
4. Cancellation is completed or submitted for review, depending on policy.
5. Relevant leave balance changes are processed.
6. Request history is updated.
7. Relevant actors are notified.

**State machine:** Cancellation-requested and cancelled states may be needed depending on policy.

**Permissions:** Own leave cancellation and administrative cancellation permissions.

**Transactional boundaries:** Cancellation and required balance changes must remain consistent.

**Notifications:** Employee and relevant reviewer.

**Audit events:** Cancellation requested, approved, rejected, or completed.

**Failure handling:** Prevent invalid cancellation and repeated balance restoration.

**Historical behavior:** Preserve the original leave request and cancellation history.

**Status:** Proposed.

---

# 8. Schedule Workflows

## WF-009: Schedule Assignment and Changes

**Owner:** Organization Module

**Purpose:** Assign work schedules to employees and manage changes over time.

**Potential actors:**
- Organization administrator.
- Authorized HR user.
- Schedule management services.

**Preconditions:**
- Employee exists within the organization.
- Work schedule exists and is active.
- Actor has the appropriate permission.
- Assignment dates are valid.

**Main flow to define:**
1. Authorized user selects an employee or group of employees.
2. User selects a work schedule.
3. System validates the assignment.
4. Assignment is created or updated.
5. Effective date is recorded.
6. Applicable employee and attendance operations use the assignment.
7. Relevant users are notified.

**State machine:** Assignment states and effective-date rules must be defined.

**Permissions:** Schedule creation, assignment, and modification permissions.

**Transactional boundaries:** Bulk assignment operations must define whether they are atomic or partially successful.

**Notifications:** Affected employees and relevant administrators.

**Audit events:** Schedule assigned, assignment changed, assignment ended.

**Failure handling:** Prevent invalid date ranges, unauthorized assignments, and prohibited overlapping assignments.

**Historical behavior:** Preserve previous schedule assignments and their effective periods.

**Status:** Proposed.

---

# 9. Payroll Workflows

## WF-010: Payroll Preparation

**Owner:** Organization Module

**Purpose:** Prepare payroll records for a defined payroll period.

**Potential actors:**
- Authorized payroll administrator.
- Payroll processing services.

**Preconditions:**
- Organization is active.
- Payroll configuration exists.
- Applicable employees and salary information are available.
- Payroll period is valid.
- Actor has payroll preparation permission.

**Main flow to define:**
1. Payroll administrator selects the payroll period.
2. System identifies eligible employees.
3. System gathers relevant salary and adjustment information.
4. System calculates payroll according to approved rules.
5. Payroll records are prepared.
6. Validation checks are performed.
7. Payroll is marked ready for review.

**State machine:** Draft and prepared states must be defined.

**Permissions:** Payroll preparation and payroll viewing permissions.

**Transactional boundaries:** Payroll calculations and record creation must avoid duplicate payroll processing for the same applicable period.

**Notifications:** Payroll administrator and relevant reviewers.

**Audit events:** Payroll preparation started, completed, or failed.

**Failure handling:** Define behavior for missing salary information, invalid adjustments, incomplete attendance data, and calculation failures.

**Historical behavior:** Preserve the inputs and calculation details needed to explain prepared payroll.

**Status:** Proposed.

---

## WF-011: Payroll Approval and Publication

**Owner:** Organization Module

**Purpose:** Review, approve, finalize, and publish payroll.

**Potential actors:**
- Payroll administrator.
- Authorized payroll approver.
- Employee.

**Preconditions:**
- Payroll preparation is complete.
- Required validation has passed.
- Actor has the appropriate permission.
- Payroll is in an approvable state.

**Main flow to define:**
1. Payroll is submitted for review.
2. Authorized approver reviews the records.
3. Approver approves or rejects payroll.
4. Approved payroll is finalized according to policy.
5. Payslips are generated or published.
6. Employees receive access to their permitted payslips.
7. Relevant notifications are sent.

**State machine:** Prepared, pending approval, approved, rejected, finalized, and published states must be reviewed.

**Permissions:** Payroll review, approval, finalization, and publication permissions.

**Transactional boundaries:** Finalization and publication must prevent duplicate or inconsistent payroll outcomes.

**Notifications:** Payroll administrator, approver, and affected employees.

**Audit events:** Payroll submitted, approved, rejected, finalized, and published.

**Failure handling:** Define recovery for incomplete payslip generation and failed notifications without repeating payroll calculations or payments unintentionally.

**Historical behavior:** Finalized payroll and published payslips must preserve their original financial information.

**Status:** Proposed.

---

## WF-012: Payroll Correction

**Owner:** Organization Module

**Purpose:** Correct payroll information after preparation or finalization.

**Potential actors:**
- Authorized payroll administrator.
- Authorized approver.

**Preconditions:**
- Payroll record exists.
- Actor has correction permission.
- Reason for correction is documented.
- Applicable payroll state permits the correction process.

**Main flow to define:**
1. Authorized user identifies a payroll issue.
2. User initiates a correction.
3. System records the correction reason.
4. System evaluates whether the payroll can be reopened or requires an adjustment record.
5. Correction is reviewed where required.
6. Approved correction is applied.
7. Updated records and relevant notifications are generated.

**State machine:** Correction-requested, under-review, approved, rejected, and completed states may be required.

**Permissions:** Payroll correction and approval permissions.

**Transactional boundaries:** Original finalized payroll information must not be overwritten without an approved correction process.

**Notifications:** Relevant payroll administrators, approvers, and affected employees.

**Audit events:** Correction requested, approved, rejected, and applied.

**Failure handling:** Prevent unauthorized changes and duplicate adjustments.

**Historical behavior:** Preserve original payroll, correction details, and resulting financial differences.

**Status:** Proposed.

---

# 10. Document Workflows

## WF-013: Document Upload and Access

**Owner:** Shared Services / Organization Module

**Purpose:** Upload, store, and provide authorized access to documents.

**Potential actors:**
- Organization administrator.
- Employee.
- Authorized document manager.
- File storage service.

**Preconditions:**
- Actor is authenticated.
- Actor has document upload or access permission.
- Target entity exists.
- File satisfies upload requirements.

**Main flow to define:**
1. Actor selects a document.
2. Backend validates file size and type.
3. Backend validates target ownership and tenant scope.
4. File is stored.
5. File metadata and ownership information are recorded.
6. Authorized users receive access according to document rules.

**State machine:** Uploaded, active, archived, and deleted states must be reviewed.

**Permissions:** Document upload, view, download, and management permissions.

**Transactional boundaries:** File storage and metadata creation must be coordinated. Failed metadata creation must not leave unmanaged files indefinitely.

**Notifications:** Relevant users when required.

**Audit events:** Document uploaded, accessed where required, downloaded where required, or removed.

**Failure handling:** Define behavior for unsupported files, storage failure, invalid ownership, and incomplete uploads.

**Historical behavior:** Preserve document ownership and retention information according to policy.

**Status:** Proposed.

---

## WF-014: Document Archival

**Owner:** Shared Services / Organization Module

**Purpose:** Archive documents that are no longer part of ordinary active operations.

**Potential actors:**
- Authorized organization administrator.
- Document management services.

**Preconditions:**
- Document exists.
- Actor has archival permission.
- Applicable retention rules permit archival.

**Main flow to define:**
1. Authorized user selects a document.
2. System validates permissions and ownership.
3. System evaluates retention requirements.
4. Document is archived.
5. Access rules are updated.
6. Archival history is recorded.

**State machine:** Active, archived, and other required lifecycle states must be defined.

**Permissions:** Document archival and restoration permissions, if supported.

**Transactional boundaries:** Metadata and access changes must remain consistent with the file storage state.

**Notifications:** Relevant users when required.

**Audit events:** Document archived and restored.

**Failure handling:** Prevent archival when legal, operational, or retention rules prohibit it.

**Historical behavior:** Preserve document history and required records.

**Status:** Proposed.

---

# 11. Organization Lifecycle Workflows

## WF-015: Organization Suspension and Reactivation

**Owner:** Platform Module

**Purpose:** Suspend or reactivate an organization according to platform-level rules.

**Potential actors:**
- Platform owner.
- Authorized platform administrator.
- System services.

**Preconditions:**
- Organization exists.
- Actor has the appropriate platform permission.
- Suspension or reactivation reason is documented where required.

**Main flow to define:**
1. Platform administrator selects an organization.
2. System validates the operation.
3. Administrator initiates suspension or reactivation.
4. System updates organization lifecycle status.
5. Organization access is evaluated and restricted or restored.
6. Relevant platform and organization users are notified.
7. The action is recorded in audit history.

**State machine:** Active, suspended, and other approved lifecycle states must be defined.

**Permissions:** Organization suspension and reactivation permissions.

**Transactional boundaries:** Organization status changes and mandatory access restrictions must take effect consistently.

**Notifications:** Relevant platform and organization administrators.

**Audit events:** Organization suspended, reactivated, reason, actor, and timestamp.

**Failure handling:** Prevent unauthorized status changes and incomplete access restrictions.

**Historical behavior:** Preserve organization history, employee records, attendance, leave, and payroll records.

**Status:** Proposed.

---

## WF-016: Subscription Lifecycle

**Owner:** Platform Module

**Purpose:** Manage an organization's subscription throughout its lifecycle.

**Potential actors:**
- Platform administrator.
- Organization administrator.
- Subscription management services.
- External payment provider, if applicable.

**Preconditions:**
- Organization exists.
- Subscription plan exists.
- Actor has appropriate permissions.
- Subscription information is valid.

**Main flow to define:**
1. Subscription is created or assigned.
2. Applicable plan and subscription period are recorded.
3. Subscription becomes active according to approved rules.
4. Subscription renewal, plan change, or expiration is processed.
5. Subscription status is updated.
6. Relevant users are notified.

**State machine:** Trial, active, past due, suspended, expired, cancelled, and other required states must be reviewed before approval.

**Permissions:** Subscription management and plan management permissions.

**Transactional boundaries:** Subscription updates and payment-related operations must be consistent and protected against duplicate processing.

**Notifications:** Organization administrator and relevant platform users.

**Audit events:** Subscription created, activated, renewed, changed, suspended, cancelled, or expired.

**Failure handling:** Define payment failures, provider unavailability, duplicate callbacks, renewal failures, and recovery.

**Historical behavior:** Preserve subscription history, plan changes, and payment-related records according to retention requirements.

**Status:** Proposed.

---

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
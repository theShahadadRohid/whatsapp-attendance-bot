# Module Boundaries and Dependencies

**Status:** Draft

For every module, document:
- Purpose and business owner
- Data it owns
- Data it may read
- Commands/actions it exposes
- APIs and events it publishes or consumes
- Authorization requirements
- Dependencies on shared services and other modules
- Explicitly excluded responsibilities

## Initial ownership rules

| Capability | Owner |
|---|---|
| Employee self-service profile view/edit | Employee |
| Employee creation and onboarding | Organization |
| Attendance check-in/out | Employee capability; shared attendance rules |
| Attendance policy configuration | Organization |
| Leave application | Employee |
| Leave policy and approval | Organization |
| Schedule viewing | Employee |
| Schedule creation and assignment | Organization |
| Payslip viewing | Employee |
| Payroll configuration and processing | Organization |
| Organization lifecycle and subscriptions | Platform |

A module may consume another module's data through an explicit service/API contract; it must not directly manipulate another module's persistence without an approved boundary.

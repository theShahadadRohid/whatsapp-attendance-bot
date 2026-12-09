# Operations and Deployment

**Status:** Draft

## 1. Purpose

This document defines the operational and deployment requirements for the Lead Bangladesh Workforce SaaS.

It establishes how the system should be configured, built, deployed, monitored, backed up, recovered, and maintained across development, staging, and production environments.

It covers:

- Frontend applications.
- Backend application and APIs.
- Database infrastructure.
- Background workers and scheduled tasks.
- File storage.
- External service integrations.
- Logging and monitoring.
- Security and operational access.
- Deployment and recovery procedures.

This document defines operational requirements and architectural boundaries. Final hosting providers, infrastructure specifications, deployment tools, and operational costs will be selected after workload and operational requirements have been documented.

## 2. Operations Principles

The system must follow these operational principles:

1. **Reliability:** Production services should operate consistently and recover safely from failures.
2. **Environment separation:** Development, staging, and production must remain separated.
3. **Controlled deployment:** Production changes must follow a predictable deployment process.
4. **Data protection:** Business data, credentials, backups, and private files must be protected.
5. **Recoverability:** Critical services must have documented recovery procedures.
6. **Observability:** System health and failures must be visible to authorized operators.
7. **Automation where practical:** Repetitive operational tasks should be automated where appropriate.
8. **Least privilege:** Infrastructure access must be restricted to authorized users.
9. **Cost awareness:** Infrastructure usage and external service costs must be monitored.
10. **Operational simplicity:** Prefer solutions that are reliable and easy to maintain without unnecessary infrastructure complexity.
11. **Scalability:** The architecture should support increasing usage without requiring an unnecessary redesign.
12. **Auditability:** Important production and administrative operations must be traceable.

## 3. Operational Scope

The operational architecture must account for the following components:

| Component | Operational responsibility |
|---|---|
| Platform Frontend | Platform administration interface |
| Organization Frontend | Organization management interface |
| Employee Experience | Employee self-service interface |
| Backend Application | APIs and business operations |
| Database | Persistent application data |
| Background Workers | Asynchronous processing |
| Scheduler | Scheduled operations |
| File Storage | Uploaded files and documents |
| Email Provider | Transactional email delivery |
| Monitoring Infrastructure | Logs, metrics, errors, and alerts |
| Backup Infrastructure | Database and file recovery |

These are logical responsibilities. They do not require separate servers or deployments.

The final infrastructure topology remains open.

## 4. Environment Separation

The system should support separate environments.

### 4.1 Development

Purpose:

- Active feature development.
- Local testing.
- Integration testing.
- Developer experimentation.

Requirements:

- Development configuration.
- Development database or isolated test database.
- Non-production credentials.
- Test email and storage integrations where appropriate.
- No unnecessary access to production data.
- Debugging tools appropriate for development.

### 4.2 Staging

Purpose:

- Validate production-like builds.
- Test API and frontend integration.
- Verify database migrations.
- Test deployment procedures.
- Perform acceptance and regression checks.
- Verify background jobs and external integrations.

Requirements:

- Separate staging configuration.
- Separate staging database.
- Separate storage configuration where practical.
- Restricted access.
- Production-like deployment settings.
- No accidental communication with production users or services.

### 4.3 Production

Purpose:

- Serve real organizations and employees.
- Process real business operations.
- Store production records and documents.

Requirements:

- Production-only credentials.
- Restricted infrastructure access.
- Secure database access.
- Automated or controlled backups.
- Monitoring and alerting.
- Documented deployment procedures.
- Tested recovery procedures.
- Appropriate resource monitoring.

### 4.4 Environment Isolation Rules

- Development must not write to production data.
- Staging must not write to production data.
- Production credentials must not be reused in development or staging.
- Environment configuration must be explicit.
- External integrations must use the correct environment.
- Database and storage access must be separated appropriately.
- Production data must not be copied into lower environments without an approved data-protection process.

## 5. Configuration and Secrets Management

Application configuration must be separated from application source code.

### 5.1 Configuration Categories

Configuration may include:

- Backend API configuration.
- Frontend public configuration.
- Database connection settings.
- Authentication and token settings.
- Email provider settings.
- File storage settings.
- Background worker settings.
- Logging and monitoring settings.
- Environment-specific feature configuration.

### 5.2 Secrets

Sensitive values include:

- Database credentials.
- Token signing keys.
- Encryption keys.
- Email provider credentials.
- File storage credentials.
- External API credentials.
- Infrastructure access credentials.

Requirements:

- Never commit secrets to source control.
- Never expose private credentials in frontend builds.
- Restrict access to production secrets.
- Use an appropriate secret-management mechanism.
- Rotate compromised credentials.
- Avoid printing secrets in deployment logs.
- Separate credentials across environments.

The final secret-management technology remains open.

### 5.3 Configuration Validation

The application should validate required configuration at startup.

Missing or invalid critical configuration must prevent unsafe operation.

Configuration changes must follow appropriate access controls and operational procedures.

## 6. Build and Deployment Pipeline

The system must use a consistent build and deployment process.

### 6.1 Source Control

Application source code should be maintained in version control.

The project should define:

- Main development branch.
- Feature branch conventions.
- Production release process.
- Commit and pull request practices.
- Version and release identification.
- Protected production branches where appropriate.

Secrets and generated sensitive files must not be committed.

### 6.2 Build Process

The build process should include:

1. Retrieve the approved source revision.
2. Install dependencies using the lockfile.
3. Validate environment configuration.
4. Run TypeScript checks where applicable.
5. Run automated checks required by the project.
6. Build frontend and backend artifacts.
7. Verify build success.
8. Prepare deployment artifacts.

Production deployment must not proceed when required build checks fail.

### 6.3 Deployment Process

A proposed production deployment flow:

1. Select an approved release.
2. Build the application.
3. Verify required checks.
4. Review database migration requirements.
5. Deploy the backend and worker changes in a compatible order.
6. Execute approved database migrations.
7. Deploy frontend assets.
8. Verify application health.
9. Verify critical user workflows.
10. Monitor the application after deployment.

The exact deployment order may differ depending on whether a change requires coordinated frontend, backend, worker, or database updates.

### 6.4 Deployment Strategies

Potential strategies include:

- Direct deployment with controlled downtime.
- Rolling deployment.
- Blue-green deployment.
- Other deployment approaches justified by operational requirements.

The selected strategy must consider:

- Hosting capabilities.
- Application architecture.
- Expected availability.
- Deployment complexity.
- Resource consumption.
- Rollback requirements.

No specific deployment strategy is approved yet.

### 6.5 Deployment Safety

- Production deployments must be controlled.
- Deployment failures must be visible.
- The previous application version should remain recoverable where practical.
- Database changes must be compatible with the deployment strategy.
- Destructive database changes must not be included in an ordinary application rollback without a recovery plan.
- Deployment credentials must be restricted.
- Production changes must be traceable to a release or authorized operation.

## 7. Database Operations

The database is a critical production component.

### 7.1 Database Responsibilities

Operations must cover:

- Database availability.
- Connection management.
- Authentication and access control.
- Storage usage.
- Performance monitoring.
- Index health.
- Backup execution.
- Backup retention.
- Recovery testing.
- Migration execution.

### 7.2 Database Access

- Production database access must be restricted.
- Application services should use controlled database credentials.
- Administrative database access must be limited.
- Database credentials must not be exposed to frontend applications.
- Database network exposure must be minimized.
- Database operations must follow approved tenant-isolation requirements.

### 7.3 Database Backup

A backup policy must define:

- Backup frequency.
- Backup method.
- Backup retention.
- Backup encryption.
- Backup storage location.
- Backup access permissions.
- Backup monitoring.
- Backup restoration procedures.

The backup process must cover the data required to restore the application.

### 7.4 Restore Testing

A backup is not considered reliable merely because a backup job completed successfully.

The system must periodically test restoration.

Restore testing should verify:

- Backup integrity.
- Database restoration success.
- Required collections and indexes.
- Referential consistency.
- Application compatibility.
- Availability of required historical data.
- Recovery procedure correctness.

Restore testing should use an isolated environment rather than overwrite production data.

### 7.5 Recovery Objectives

The project must define:

**Recovery Point Objective (RPO):** The maximum acceptable amount of data loss measured in time.

**Recovery Time Objective (RTO):** The maximum acceptable time required to restore the service.

Final RPO and RTO targets remain open until business and workload requirements are documented.

## 8. Logging, Metrics, and Error Reporting

The system must provide enough operational information to identify and investigate failures.

### 8.1 Application Logging

Logs should capture relevant operational events, including:

- Application startup and shutdown.
- API errors.
- Database connection failures.
- Authentication failures.
- Background job failures.
- External provider failures.
- Deployment and migration events.
- Important system warnings.

Logs should use a consistent structured format where practical.

### 8.2 Request Correlation

The system should support request or correlation identifiers.

A request identifier should help connect related events across:

- API requests.
- Application services.
- Background jobs.
- External service operations.
- Error reports.

Sensitive information must not be included unnecessarily.

### 8.3 Metrics

The system should monitor relevant metrics, including:

**Application metrics**
- Request volume.
- Response time.
- Error rate.
- API availability.

**Database metrics**
- Database availability.
- Connection usage.
- Query performance.
- Storage consumption.
- Resource utilization.

**Background job metrics**
- Queue size.
- Processing time.
- Failed jobs.
- Retry counts.
- Delayed jobs.

**Infrastructure metrics**
- CPU usage.
- Memory usage.
- Disk usage.
- Network usage.
- Resource saturation.

### 8.4 Error Reporting

Production errors should be captured through an appropriate error-reporting mechanism.

Error reports should contain sufficient diagnostic context without exposing:

- Passwords.
- Authentication tokens.
- Private credentials.
- Unnecessary personal information.
- Confidential payroll information.

### 8.5 Audit Logs and Operational Logs

Audit logs and operational logs serve different purposes.

- Audit logs record important user and administrative actions.
- Operational logs record application behavior and failures.
- Metrics describe system performance and resource usage.

These responsibilities must remain distinct.

## 9. Health Checks and Readiness

The system must provide a way to determine whether services are operating correctly.

### 9.1 Health Checks

Health checks should identify whether an application process is running and able to respond.

Potential checks include:

- Backend application process.
- Database connectivity.
- Required external dependencies.
- Background worker process.
- File storage connectivity where appropriate.

### 9.2 Readiness Checks

Readiness checks determine whether a service is ready to receive its intended workload.

A service should not be considered ready when critical dependencies required for its operation are unavailable.

### 9.3 Liveness Checks

Liveness checks determine whether a process is functioning or needs to be restarted.

Liveness checks must be designed carefully to avoid repeated restarts caused by temporary dependency failures.

### 9.4 Health Endpoint Security

- Health endpoints must not expose secrets.
- Detailed infrastructure information should be restricted.
- Public health information should be limited to what is operationally necessary.
- Internal diagnostics should require appropriate access.

## 10. Background Worker Operation

Background workers execute asynchronous and scheduled tasks.

Examples:

- Email delivery.
- In-app notification delivery.
- Attendance processing.
- Automatic checkout.
- Absence processing.
- Scheduled reminders.
- File processing.
- Data cleanup.
- Subscription-related processing.

### 10.1 Worker Responsibilities

Workers must:

- Execute approved job types.
- Validate job input.
- Establish the required trusted context.
- Apply domain business rules.
- Record job status.
- Handle failures.
- Support controlled retries.
- Avoid duplicate business outcomes.

### 10.2 Job Execution Safety

- Jobs must not trust arbitrary client-provided tenant identifiers.
- Organization-specific jobs must validate organization scope.
- Jobs must use the correct business module.
- Job execution must be safe against repeated processing where necessary.
- Failed jobs must remain observable.
- Manual retry operations must be restricted.

### 10.3 Worker Availability

The operational design must define:

- How workers start and stop.
- How workers are supervised.
- How jobs are queued.
- How failed jobs are handled.
- How stuck jobs are detected.
- How worker capacity is monitored.
- How workers recover after restart.

### 10.4 Scheduler Reliability

Scheduled operations must define:

- Scheduling rules.
- Time zone handling.
- Duplicate execution protection.
- Missed-run handling.
- Retry behavior.
- Execution history.

Organization-specific schedules must respect the organization's configured time zone.

The final queue and scheduler technologies remain open.

## 11. File Storage Lifecycle

The system must define how files move through their lifecycle.

### 11.1 File Lifecycle

A typical file lifecycle may include:

1. File selection.
2. Upload authorization.
3. File validation.
4. Storage.
5. Metadata creation.
6. Association with a business record.
7. Authorized access.
8. Replacement or archival where applicable.
9. Deletion according to approved retention rules.

### 11.2 Storage Operations

The system must monitor:

- Storage usage.
- Upload failures.
- Retrieval failures.
- File processing failures.
- Provider availability.
- Storage costs.
- Orphaned files.
- Retention and deletion operations.

### 11.3 File and Database Consistency

Database records and external file storage do not necessarily share one atomic transaction.

The system must handle cases where:

- Upload succeeds but metadata creation fails.
- Metadata creation succeeds but storage is unavailable.
- A file is replaced.
- A business record is deleted or archived.
- File deletion fails.
- A storage provider becomes unavailable.

The implementation must include a safe reconciliation or cleanup strategy.

### 11.4 Private File Protection

- Private files must not become publicly accessible by default.
- File access must be authorized.
- Organization ownership must be enforced.
- Storage credentials must remain private.
- File deletion must follow approved authorization and retention rules.

## 12. Database Migration Execution and Rollback

Database schema and data changes must follow a controlled migration process.

### 12.1 Migration Requirements

Every migration should define:

- Migration identifier.
- Purpose.
- Affected collections or records.
- Required preconditions.
- Schema changes.
- Data transformation requirements.
- Index changes.
- Compatibility considerations.
- Execution order.
- Failure behavior.
- Recovery or rollback strategy.

### 12.2 Migration Execution

Proposed process:

1. Review the migration.
2. Test it against a non-production database.
3. Verify expected data changes.
4. Create or verify a suitable backup.
5. Confirm production readiness.
6. Execute the migration through an authorized process.
7. Verify the resulting database state.
8. Record migration completion.

### 12.3 Rollback Strategy

Not all database migrations can be safely reversed.

The migration plan must distinguish:

- Reversible schema changes.
- Reversible data changes.
- Irreversible data transformations.
- Destructive operations.
- Changes requiring restoration from backup.

Where possible, prefer backward-compatible changes.

For example, a field may be introduced before the application begins depending on it, allowing deployments to transition safely.

Destructive changes should be delayed until compatibility and data preservation have been verified.

### 12.4 Migration History

The system must maintain a reliable record of executed migrations.

Production migrations must not be executed repeatedly without an explicit and safe migration policy.

## 13. Incident Response and Access Control

The project must establish procedures for operational and security incidents.

### 13.1 Possible Incidents

Examples include:

- Application downtime.
- Database unavailability.
- Failed deployments.
- Data corruption.
- Unexpected data deletion.
- Cross-organization data exposure.
- Unauthorized account access.
- Compromised credentials.
- File storage failures.
- Background job failures.
- External provider outages.
- Unexpected infrastructure costs.

### 13.2 Incident Response Process

A proposed process:

1. Detect the incident.
2. Assess its severity and impact.
3. Assign an authorized responder.
4. Contain the issue.
5. Protect affected data and services.
6. Restore normal operation.
7. Verify recovery.
8. Document the incident.
9. Investigate the cause.
10. Identify preventive improvements.

### 13.3 Infrastructure Access Control

Infrastructure access must follow least privilege.

Requirements:

- Restrict server access.
- Restrict database administration.
- Restrict production deployment permissions.
- Protect SSH and administrative credentials.
- Avoid shared personal credentials.
- Revoke access when responsibilities change.
- Maintain appropriate access records.
- Separate ordinary application permissions from infrastructure administration.

### 13.4 Emergency Access

The system should define a controlled emergency-access process.

Emergency access must:

- Be limited to authorized personnel.
- Have a documented purpose.
- Be recorded.
- Be revoked when no longer required.
- Be reviewed after the incident.

### 13.5 Incident Documentation

Incident records should include:

- Incident identifier.
- Detection time.
- Description.
- Severity.
- Affected services.
- Affected organizations where known.
- Actions taken.
- Recovery time.
- Root cause where established.
- Preventive actions.

Security incidents involving personal or confidential information must follow applicable notification and reporting requirements.

## 14. Capacity and Cost Monitoring

The infrastructure must be monitored for resource consumption and operational cost.

### 14.1 Capacity Monitoring

Monitor:

- CPU utilization.
- Memory usage.
- Disk usage.
- Database storage.
- Database connections.
- API request volume.
- Response time.
- Background job queue size.
- File storage consumption.
- Network usage.

### 14.2 Capacity Planning

Capacity planning must consider:

- Number of organizations.
- Number of employees.
- Concurrent users.
- Daily attendance activity.
- File uploads and downloads.
- Notification volume.
- Background job volume.
- Report and export activity.
- Database growth.
- Historical data retention.

The system should identify resource limits before they cause service disruption.

### 14.3 Cost Monitoring

Monitor costs associated with:

- Hosting infrastructure.
- Database services.
- File storage.
- Backups.
- Email delivery.
- Monitoring and error reporting.
- External integrations.
- Network usage.
- Domain and certificate services.

### 14.4 Scaling Decisions

Scaling decisions should be based on measured workload and bottlenecks.

Potential approaches include:

- Increasing server resources.
- Optimizing database queries and indexes.
- Separating background workers.
- Increasing worker concurrency.
- Improving caching.
- Separating infrastructure components.
- Introducing additional application instances.

The system should not introduce additional infrastructure complexity without a measurable operational reason.

## 15. Workload and Operational Requirements

Final deployment choices must be made after documenting expected workload.

The following information must be established:

| Requirement | Information needed | Status |
|---|---|---|
| Organization count | Expected initial and future number of organizations | Open |
| Employee count | Expected employees per organization and total | Open |
| Concurrent users | Expected simultaneous usage | Open |
| Attendance workload | Expected daily check-in and check-out activity | Open |
| File workload | Expected upload volume, file sizes, and retention | Open |
| API workload | Expected request volume and traffic patterns | Open |
| Background jobs | Expected job types, frequency, and volume | Open |
| Database growth | Expected record growth and storage requirements | Open |
| Availability | Required service availability | Open |
| Recovery Point Objective | Acceptable data-loss window | Open |
| Recovery Time Objective | Acceptable recovery time | Open |
| Budget | Initial and recurring infrastructure budget | Open |
| Operational capacity | Available people and time for maintenance | Open |

Deployment decisions should consider both current requirements and reasonable growth.

## 16. Deployment Architecture Decisions

The following decisions remain open:

| ID | Decision | Status |
|---|---|---|
| OPS-001 | Hosting provider | Open |
| OPS-002 | VPS, managed hosting, or another infrastructure model | Open |
| OPS-003 | Frontend deployment strategy | Open |
| OPS-004 | Backend deployment strategy | Open |
| OPS-005 | Database hosting and management approach | Open |
| OPS-006 | Background worker deployment approach | Open |
| OPS-007 | Scheduler implementation | Open |
| OPS-008 | File storage provider | Open |
| OPS-009 | Reverse proxy and HTTPS configuration | Open |
| OPS-010 | CI/CD tooling | Open |
| OPS-011 | Monitoring and error-reporting tools | Open |
| OPS-012 | Backup infrastructure | Open |
| OPS-013 | Deployment and rollback strategy | Open |
| OPS-014 | Scaling approach | Open |
| OPS-015 | Production availability target | Open |
| OPS-016 | RPO and RTO targets | Open |

No hosting provider, server size, or deployment topology is approved by this document.

## 17. Related Architecture Documents

This document must remain consistent with:

- `00-foundation/architecture-charter.md`
- `01-system-architecture/system-context.md`
- `01-system-architecture/module-catalogue.md`
- `01-system-architecture/module-boundaries-and-dependencies.md`
- `02-identity-and-access/authentication.md`
- `02-identity-and-access/authorization-model.md`
- `03-multi-tenancy/tenant-isolation.md`
- `04-database/database-design-standards.md`
- `04-database/collection-catalogue.md`
- `04-database/relationships-and-constraints.md`
- `05-api/api-standards.md`
- `06-workflows/workflow-catalogue.md`
- `07-frontend/frontend-architecture.md`
- `08-platform-services/shared-services-catalogue.md`
- `09-security-and-operations/security-baseline.md`
- `10-migration/existing-code-migration-plan.md`
- `10-migration/implementation-roadmap.md`

## 18. Approval Criteria

This document may be approved when:

- Environment separation requirements are defined.
- Configuration and secrets management responsibilities are established.
- Build and deployment requirements are documented.
- Database backup and restoration procedures are defined.
- Logging, metrics, and error reporting requirements are clear.
- Health checks and readiness requirements are established.
- Background worker operations are documented.
- File storage lifecycle requirements are defined.
- Database migration and recovery procedures are documented.
- Incident response and infrastructure access requirements are established.
- Capacity and cost monitoring requirements are documented.
- Expected workload and operational requirements are sufficiently understood.
- Deployment decisions are supported by the documented workload.

**Final Status:** Draft — Under Review
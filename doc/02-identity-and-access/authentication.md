# Authentication Architecture

**Status:** Draft — recommended authentication rules defined; implementation details pending  
**Version:** 1.1  
**Document:** Identity and Access — Authentication Architecture

## 1. Purpose

This document defines how users authenticate with Lead Bangladesh Workforce SaaS.

It establishes the rules for:

- Login identifiers.
- Password security.
- Access tokens and refresh tokens.
- Session management.
- Account activation.
- Contact verification.
- Password reset and recovery.
- Login protection.
- Logout.
- Account status and authentication restrictions.

Authentication confirms the identity of an account. It does not independently grant permission to access organization or platform resources.

Authorization is handled separately by the Authorization Architecture.

## 2. Authentication Scope

The system supports two separate authentication scopes:

### 2.1 Platform Authentication

Used by:

- Platform Owner.
- Platform Administrators.
- Platform Support Staff.
- Other authorized platform users.

Platform accounts authenticate through the platform login interface.

Platform login uses email address and password.

### 2.2 Organization Authentication

Used by:

- Organization Owners.
- Organization Administrators.
- HR users.
- Managers.
- Moderators.
- Employees.

All organization users authenticate through the organization's employee login system using their registered phone number and password.

Users with HR or administrative permissions use the same organization account as their employee identity.

Their permissions determine whether they can access the separate organization administration dashboard.

An administrative dashboard is a separate interface, not a separate authentication account.

Each organization account belongs to exactly one organization.

An account cannot switch between organizations.

Platform and organization authentication contexts must remain separate.

## 3. Login Identifiers and Uniqueness

### 3.1 Employee and Organization Login

Organization login uses:

- Employee phone number.
- Password.

The organization context must be determined before validating the account.

The organization context may be resolved through:

- An organization-specific login URL.
- An organization subdomain.
- An explicit organization identifier.

The backend must verify that the phone number belongs to an employee account within the identified organization.

Employees must not use their optional email address as their organization login identifier.

### 3.2 HR and Administrative Access

HR and administrative users who are also employees use:

- Their employee phone number.
- Their employee account password.

After successful authentication, the backend determines their assigned permissions.

Users with the appropriate permissions may access the organization administration dashboard.

There is no separate HR/Admin login account required under the current architecture.

### 3.3 Platform Login

Platform login uses:

- Platform account email.
- Password.

Platform authentication must not use an organization identifier as a substitute for platform identity.

Platform and organization authentication must remain separate, even when the same person has accounts in both contexts.

### 3.4 Phone Number Uniqueness

Employee phone numbers must follow these rules:

- Every Employee Profile must have one required primary phone number.
- Phone numbers must be globally unique across all Employee Profiles in the SaaS.
- The same phone number cannot be assigned to employee profiles in different organizations.
- Phone numbers must be stored in a normalized international format with a country code.
- An employee may update their phone number without administrator approval.
- A new phone number must be globally unique and verified through OTP before the change is saved.

Phone numbers are login identifiers for organization employee accounts.

### 3.5 Email Address Rules

Employee email addresses are optional.

Email addresses may be used for:

- Notifications.
- Account-related communication.
- Password or account recovery where supported.
- Other approved communication workflows.

Employee email addresses are not organization login identifiers.

Platform account emails must be unique among platform accounts.

Email addresses used by different organization accounts may be identical across separate organizations, subject to the account model and its uniqueness constraints.

Platform and organization accounts may use the same email address because they belong to separate authentication scopes.

Email comparisons must use a consistent normalization strategy.

For example, leading and trailing whitespace must be removed, and email casing must be handled consistently.

### 3.6 Login Failure Responses

Login responses must not unnecessarily reveal whether a phone number, email address, or account exists.

Invalid credentials should produce a generic authentication failure response.

## 4. Password Security

### 4.1 Password Storage

Passwords must never be stored in plaintext.

The system must use a modern password hashing algorithm.

Recommended algorithm:

- Argon2id.

Password hashes must be stored securely and must never be returned through APIs or exposed in logs.

### 4.2 Password Policy

Recommended initial policy:

- Minimum 12 characters.
- Allow long passphrases.
- Allow spaces and special characters.
- Do not require arbitrary combinations of uppercase, lowercase, numbers, and symbols.
- Reject commonly compromised or extremely weak passwords.
- Do not silently truncate passwords.
- Never send permanent passwords through email, SMS, or other communication channels.

The policy may be updated as security requirements evolve.

### 4.3 Password Changes

Authenticated users may change their own password after verifying their current password.

After a successful password change:

- Revoke other active sessions by default.
- Require authentication again on revoked sessions.
- Notify the account owner through an available verified contact channel.

For employees, the notification may use their registered email if available or their verified phone number through an appropriate delivery service.

For platform accounts, the notification may use the registered platform email.

### 4.4 Password Hash Upgrades

Password hashes must support future algorithm and parameter upgrades.

When appropriate, the system may rehash passwords after successful authentication using stronger parameters.

## 5. Access Token and Refresh Token Strategy

The recommended browser authentication strategy uses:

- Short-lived access tokens.
- Long-lived refresh tokens.
- Server-side refresh-session tracking.
- Refresh-token rotation.

### 5.1 Access Token

The access token is used to authenticate API requests.

Recommended properties:

- Short expiration, approximately 15 minutes.
- Identifies the authenticated account.
- Identifies the authentication scope.
- Contains only necessary claims.
- Must not contain passwords or sensitive personal information.
- Must not independently grant permissions.

For organization accounts, the token must identify the account's organization context and authenticated account.

For platform accounts, it must identify the platform authentication context.

### 5.2 Refresh Token

The refresh token is used to obtain a new access token.

Recommended properties:

- Cryptographically secure random value.
- Stored securely in a browser cookie.
- Stored as a hash in server-side session storage.
- Rotated whenever it is successfully used.
- Revocable by the server.
- Associated with one account and one session.

Refresh tokens must not be treated as permanent credentials.

### 5.3 Browser Token Storage

Recommended browser implementation:

- Refresh token: Secure, HttpOnly cookie.
- Access token: Held in application memory.
- Do not store authentication tokens in localStorage or sessionStorage.
- Use HTTPS in production.
- Apply appropriate SameSite cookie settings.
- Apply CSRF protection where cookie-based authentication requires it.

Cookie domain and cross-origin settings must be configured according to the final frontend and backend deployment architecture.

### 5.4 Refresh Token Rotation

Whenever a refresh token is successfully used:

1. Validate the existing refresh token.
2. Validate its associated session.
3. Revoke or invalidate the previous refresh token.
4. Issue a new refresh token.
5. Update the stored token hash.
6. Issue a new access token.

If an already-rotated refresh token is reused, treat it as a possible token theft event.

The affected refresh-token family must be revoked, and the event must be recorded.

## 6. Session Management

Every successful login creates an authenticated session.

A session must be associated with:

- One user account.
- One authentication scope.
- One session identifier.
- Refresh-token information.
- Creation time.
- Last activity time.
- Expiration time.
- Revocation status.

Optional security metadata may include device information and approximate IP information.

### 6.1 Session Expiration

Recommended initial values:

| Setting | Recommended value |
|---|---|
| Access token lifetime | 15 minutes |
| Refresh token idle lifetime | 7 days |
| Refresh token absolute lifetime | 30 days |

These are initial recommendations, not permanent product requirements.

The system may apply stricter session policies to privileged accounts.

### 6.2 Session Rotation

Refresh-token rotation must occur during refresh operations.

Session identity should remain stable during normal token rotation unless the security policy requires a new session.

### 6.3 Session Revocation

A session may be revoked when:

- The user logs out.
- The account is suspended or disabled.
- The password is changed.
- An administrator revokes access.
- Suspicious token reuse is detected.
- The session expires.

Revoked sessions must not be usable to obtain new access tokens.

### 6.4 Multiple Devices

An account may have multiple active sessions unless a stricter policy is configured.

Each session must be independently revocable.

Users should be able to log out from all devices.

## 7. Account Activation and Contact Verification

### 7.1 Employee Account Creation

Employee accounts are created through the Organization employee onboarding workflow.

Employees cannot independently create organization accounts through public registration.

Each employee account must have a required phone number.

An employee email address is optional.

### 7.2 Invitation Process

The onboarding workflow must:

1. Create the Employee Profile.
2. Create the associated Organization Account.
3. Set the account status to Pending Activation.
4. Generate a cryptographically secure activation or invitation token.
5. Store only a hash of the token.
6. Set an expiration time.
7. Deliver the activation instructions through an approved contact channel.

The activation delivery channel must support employees who do not have an email address.

The final SMS/OTP or invitation delivery implementation remains an open technical decision.

### 7.3 Invitation Token Rules

Invitation or activation tokens must:

- Be unpredictable.
- Be stored hashed.
- Be single-use.
- Expire after a defined period.
- Be invalidated after successful activation.
- Be invalidated when a replacement invitation is issued.
- Be protected against repeated attempts.

Recommended initial invitation expiration: 24 hours.

### 7.4 Account Activation

When the employee receives a valid activation request:

1. Validate the activation token or OTP.
2. Verify that it has not expired or been used.
3. Verify the employee's required phone number.
4. Allow the employee to set a password.
5. Activate the organization account.
6. Invalidate the activation token or OTP.
7. Record the activation event.

The employee can then log in using the organization's employee login interface with their phone number and password.

### 7.5 Invitation Delivery Failure

Delivery failure must not automatically delete the Employee Profile or Organization Account.

The account remains Pending Activation.

Authorized organization administrators must be able to request a replacement invitation or activation request.

Issuing a replacement must invalidate the previous token or OTP.

## 8. Password Reset and Account Recovery

### 8.1 Employee Account Recovery

Employees authenticate using their phone number and password.

Employee password recovery must support employees who do not have an email address.

The recovery process should:

1. Accept the organization context and employee phone number.
2. Return a generic response that does not reveal account existence.
3. Verify the employee's identity using an approved recovery method.
4. Generate a secure, single-use reset token or OTP.
5. Set an expiration time.
6. Deliver the recovery instructions through an approved verified contact channel.
7. Validate the token or OTP before allowing a password change.
8. Invalidate the token or OTP after successful use.
9. Revoke existing sessions after a successful password reset.
10. Notify the account owner through an available contact channel.

The final recovery verification and delivery method remains an implementation decision.

### 8.2 Platform Account Recovery

Platform users may request password recovery using their platform account email.

The process must:

1. Accept the platform authentication scope and email address.
2. Return a generic response that does not reveal account existence.
3. Generate a secure, single-use reset token.
4. Store only its hash.
5. Set an expiration time.
6. Deliver the reset link through the registered email.
7. Validate the token before allowing a password change.
8. Invalidate the token after successful use.
9. Revoke existing sessions after a successful password reset.
10. Notify the account owner.

Recommended initial password reset token expiration: 30 minutes.

Reset tokens must not be reusable.

## 9. Login Throttling and Abuse Protection

Authentication endpoints must be protected against automated abuse.

Required protections:

- Rate limiting for login attempts.
- Rate limiting for password reset requests.
- Rate limiting for invitation activation attempts.
- Rate limiting for OTP verification and resend requests.
- Rate limiting for refresh operations.
- Temporary delays or restrictions after repeated failures.
- Monitoring of suspicious authentication activity.
- Generic authentication error messages.
- Secure logging without passwords, OTP values, or raw tokens.

Temporary login restrictions must not permanently disable an account merely because someone repeatedly enters an incorrect password.

Rate limits should consider multiple signals, such as account identifier, organization context, IP address, and request patterns.

## 10. Logout and Session Revocation

### 10.1 Current Session Logout

When a user logs out:

- Revoke the current refresh session.
- Clear the authentication cookie.
- Prevent future token refresh using that session.

The access token may remain technically valid until its short expiration unless the system implements immediate access-token revocation.

### 10.2 All-Device Logout

Users must be able to revoke all active sessions belonging to their account.

After this operation:

- All refresh sessions are revoked.
- Existing refresh tokens cannot be reused.
- The browser authentication cookie is cleared.
- Other devices must authenticate again.

### 10.3 Administrative Revocation

Authorized administrators may revoke an account's sessions when security or employment circumstances require it.

Such operations must be audited.

## 11. Account Status Behavior

Account status determines whether authentication is allowed.

Initial account statuses:

| Status | Can log in? | Description |
|---|---|---|
| Pending Activation | No | Account awaits activation |
| Active | Yes | Account may authenticate |
| Suspended | No | Account access is temporarily restricted |
| Disabled | No | Account access is administratively disabled |

Additional temporary states, such as rate-limited or locked login attempts, may be managed separately from the permanent account status.

### 11.1 Pending Activation

- Login is denied.
- A valid activation request may activate the account.
- An administrator may request a replacement activation message.

### 11.2 Active

- Authentication is allowed.
- Authorization is still required for every protected operation.
- Administrative dashboard access is determined by assigned permissions.

### 11.3 Suspended

- New login attempts are denied.
- Refresh operations are denied.
- Active sessions must be revoked.
- The reason and administrative action should be recorded.

### 11.4 Disabled

- Authentication is denied.
- Refresh operations are denied.
- Active sessions must be revoked.
- Reactivation requires an authorized operation.

## 12. Account and Employment Lifecycle Separation

Authentication account status and employee employment status are separate concepts.

For example:

- Employment termination does not mean the account record should be deleted.
- Termination must trigger the appropriate organization access restriction.
- Historical attendance, payroll, leave, and employment records must remain preserved according to retention rules.
- A suspended employee account must not authenticate.
- Reactivation must follow an authorized organization workflow.

The Organization employee lifecycle document defines how employment changes affect account access.

## 13. Authentication and Authorization Separation

Authentication establishes:

- Which account is making the request.
- Whether the account is valid.
- Which authentication scope applies.
- Whether the session is valid.

Authentication does not establish unrestricted access to resources.

Authorization must separately determine:

- Whether the account has the required permission.
- Whether the account can access the requested organization.
- Whether the account can access the requested resource.
- Whether the requested operation is permitted.
- Whether the account can access the organization administration dashboard.

Every protected backend operation must enforce authorization independently of frontend route protection.

The frontend may show or hide dashboard routes and actions based on permissions, but the backend remains authoritative.

## 14. Security Requirements

The authentication system must:

- Use HTTPS in production.
- Store password hashes rather than plaintext passwords.
- Use secure random tokens and OTPs.
- Hash invitation and password reset tokens at rest.
- Protect refresh tokens from browser JavaScript access.
- Validate token expiration and revocation.
- Apply appropriate CSRF and CORS protections.
- Prevent token leakage through logs and error messages.
- Revoke sessions when account security requires it.
- Audit important authentication events.
- Avoid exposing account existence through public authentication responses.
- Protect employee phone numbers and contact information.
- Enforce global employee phone-number uniqueness at the database level.

## 15. Open Implementation Decisions

The following details require final technical design:

- Exact token format and signing algorithm.
- Exact token claims.
- Cookie names, domain, path, and SameSite configuration.
- CSRF implementation.
- Session and refresh-token database schema.
- Rate-limit thresholds.
- OTP generation, expiration, retry, and resend limits.
- SMS/OTP delivery provider and integration.
- Employee account activation and recovery delivery methods.
- Whether multi-factor authentication will be required for privileged accounts.
- Whether device management will be exposed in the user interface.
- Exact session policy for platform administrators.
- Production email delivery and recovery configuration.

These decisions must be finalized before implementation.

## 16. Approval Criteria

This document can be approved when:

- Platform and organization authentication scopes are defined.
- Employee and platform login identifiers are established.
- HR/Admin dashboard access through employee accounts is defined.
- Phone and email uniqueness rules are established.
- Password storage requirements are defined.
- Token and session behavior is established.
- Account activation and recovery processes are defined.
- Logout and session revocation behavior is clear.
- Account status behavior is documented.
- Authentication and authorization responsibilities are separated.
- Remaining implementation decisions are recorded.
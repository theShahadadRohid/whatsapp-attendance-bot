# Authentication Architecture

**Status:** Draft — recommended authentication rules defined; implementation details pending  
**Version:** 1.0  
**Document:** Identity and Access — Authentication Architecture

## 1. Purpose

This document defines how users authenticate with Lead Bangladesh Workforce SaaS.

It establishes the rules for:

- Login identifiers.
- Password security.
- Access tokens and refresh tokens.
- Session management.
- Account activation.
- Email verification.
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

### 2.2 Organization Authentication

Used by:
- Organization Owners.
- Organization Administrators.
- HR users.
- Managers.
- Moderators.
- Employees.

Organization accounts authenticate through the appropriate organization's login interface.

Each organization account belongs to exactly one organization.

An account cannot switch between organizations.

Platform and organization authentication contexts must remain separate.

## 3. Login Identifiers and Uniqueness

### 3.1 Organization Login

The recommended login identifier is:

- Organization identifier.
- Organization account email.
- Password.

The organization identifier may be resolved from an organization-specific login URL, subdomain, or an explicit organization code.

The backend must determine the organization context before validating the organization account.

### 3.2 Platform Login

Platform login uses:

- Platform account email.
- Password.

Platform authentication must not use an organization identifier as a substitute for platform identity.

### 3.3 Email Uniqueness

Recommended rules:

- Platform account emails must be unique among platform accounts.
- Organization account emails must be unique within their organization.
- The same email address may be used for separate accounts in different organizations.
- Platform and organization accounts may use the same email address because they belong to separate authentication scopes.

Email comparisons must use a consistent normalization strategy.

For example, leading and trailing whitespace must be removed, and email casing must be handled consistently.

The system must not assume that email uniqueness is global across all account types.

### 3.4 Login Failure Responses

Login responses must not unnecessarily reveal whether an email address or account exists.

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
- Never send permanent passwords through email.

The policy may be updated as security requirements evolve.

### 4.3 Password Changes

Authenticated users may change their own password after verifying their current password.

After a successful password change:

- Revoke other active sessions by default.
- Require authentication again on revoked sessions.
- Notify the account owner through the registered email address.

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

For organization accounts, the token must identify the account's organization context.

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

## 7. Account Activation and Email Verification

### 7.1 Employee Account Creation

Employee accounts are created through the Organization employee onboarding workflow.

Employees cannot independently create organization accounts through public registration.

### 7.2 Invitation Process

The onboarding workflow must:

1. Create the employee record.
2. Create the associated organization account.
3. Set the account status to Pending Activation.
4. Generate a cryptographically secure invitation token.
5. Store only a hash of the invitation token.
6. Set an expiration time.
7. Send the invitation through the email delivery service.

### 7.3 Invitation Token Rules

Invitation tokens must:

- Be unpredictable.
- Be stored hashed.
- Be single-use.
- Expire after a defined period.
- Be invalidated after successful activation.
- Be invalidated when a replacement invitation is issued.
- Be protected against repeated attempts.

Recommended initial invitation expiration: 24 hours.

### 7.4 Account Activation

When the employee opens a valid invitation:

1. Validate the token.
2. Verify that it has not expired or been used.
3. Allow the employee to set a password.
4. Mark the account email as verified.
5. Activate the account.
6. Invalidate the invitation token.
7. Record the activation event.

The employee can then log in using the organization's login interface.

### 7.5 Invitation Delivery Failure

Email delivery failure must not automatically delete the employee record or account.

The account remains Pending Activation.

Authorized organization administrators must be able to request a replacement invitation.

Issuing a replacement invitation must invalidate the previous token.

## 8. Password Reset and Account Recovery

Users must be able to request a password reset through their account email.

The process must:

1. Accept the appropriate authentication scope and login identifier.
2. Return a generic response that does not reveal account existence.
3. Generate a secure, single-use reset token.
4. Store only its hash.
5. Set an expiration time.
6. Deliver the reset link through email.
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
- Rate limiting for refresh operations.
- Temporary delays or restrictions after repeated failures.
- Monitoring of suspicious authentication activity.
- Generic authentication error messages.
- Secure logging without passwords or raw tokens.

Temporary login restrictions must not permanently disable an account merely because someone repeatedly enters an incorrect password.

Rate limits should consider multiple signals, such as account identifier, IP address, and request patterns.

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
- A valid invitation may activate the account.
- An administrator may resend the invitation.

### 11.2 Active

- Authentication is allowed.
- Authorization is still required for every protected operation.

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

Every protected backend operation must enforce authorization independently of frontend route protection.

## 14. Security Requirements

The authentication system must:

- Use HTTPS in production.
- Store password hashes rather than plaintext passwords.
- Use secure random tokens.
- Hash invitation and password reset tokens at rest.
- Protect refresh tokens from browser JavaScript access.
- Validate token expiration and revocation.
- Apply appropriate CSRF and CORS protections.
- Prevent token leakage through logs and error messages.
- Revoke sessions when account security requires it.
- Audit important authentication events.
- Avoid exposing account existence through public authentication responses.

## 15. Open Implementation Decisions

The following details require final technical design:

- Exact token format and signing algorithm.
- Exact token claims.
- Cookie names, domain, path, and SameSite configuration.
- CSRF implementation.
- Session and refresh-token database schema.
- Rate-limit thresholds.
- Whether multi-factor authentication will be required for privileged accounts.
- Whether device management will be exposed in the user interface.
- Exact session policy for platform administrators.
- Production email delivery and recovery configuration.

These decisions must be finalized before implementation.

## 16. Approval Criteria

This document can be approved when:

- Platform and organization authentication scopes are defined.
- Login identifiers and uniqueness rules are established.
- Password storage requirements are defined.
- Token and session behavior is established.
- Account activation and recovery processes are defined.
- Logout and session revocation behavior is clear.
- Account status behavior is documented.
- Authentication and authorization responsibilities are separated.
- Remaining implementation decisions are recorded.
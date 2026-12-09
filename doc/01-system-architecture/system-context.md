# System Context

**Status:** Draft

## System actors

- Platform owner and platform administrators
- Organization owner and organization administrators
- HR, managers, moderators, and other organization-authorized users
- Employees using the employee portal
- External providers: email, file storage, payment provider (if enabled), and other integrations

## Logical layers

1. Platform capabilities
2. Organization capabilities
3. Employee self-service capabilities
4. Shared application services
5. Persistence and external infrastructure

## Context boundaries

Platform administration manages the SaaS itself. Organization administration manages one tenant's workforce and policies. Employee capabilities expose an individual's permitted self-service operations.

Shared services provide common capabilities but must not bypass the authorization and tenant context of the calling module.

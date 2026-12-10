# Entity Relationship Diagrams (ERDs)

**Status:** Draft

## 1. Purpose

This directory stores the Entity Relationship Diagrams (ERDs) for the Lead Bangladesh Workforce SaaS architecture.

The diagrams provide visual representations of the system's major entities, their relationships, and ownership boundaries.

They help us understand:

- Which entities exist in the system.
- How entities relate to one another.
- Which module owns each entity.
- Which entities belong to an organization.
- How identity, organization, and employee data are connected.
- How major business domains interact.

**Important:** All diagrams are conceptual until the entity definitions, collection schemas, relationships, cardinalities, and constraints have been reviewed and approved.

A diagram must not be treated as the final database implementation.

---

## 2. Diagram Catalogue

The following conceptual ERD files are currently maintained in this directory.

| File | Purpose | Status |
|---|---|---|
| `identity-erd.mmd` | Accounts, sessions, and identity relationships | Conceptual — Under Review |
| `organization-erd.mmd` | Organization, departments, designations, work locations, and employee relationships | Conceptual — Under Review |
| `employee-erd.mmd` | Employee profiles and employee-related records | Conceptual — Under Review |
| `attendance-erd.mmd` | Attendance records, policies, adjustments, and reviews | Conceptual — Under Review |
| `leave-erd.mmd` | Leave requests, types, policies, balances, and history | Conceptual — Under Review |
| `payroll-erd.mmd` | Payroll records, salary structures, adjustments, and payslips | Conceptual — Under Review |

### Deferred diagram

| File | Purpose | Status |
|---|---|---|
| `global-erd.mmd` | Overall view of major system entities and relationships | Deferred |

The global ERD will be created only when the domain-specific diagrams have been reviewed and their relationships are sufficiently stable.

Additional diagrams may be introduced when a domain becomes too complex to represent clearly in an existing diagram.

## 3. Diagram Responsibilities

### 3.1 Global ERD

**File:** `global-erd.mmd`

Provides the high-level view of the complete system.

It should include:

- Platform-level entities.
- Identity and access entities.
- Organization entities.
- Employee entities.
- Major business-domain entities.
- Important relationships between domains.

The global ERD should remain readable. Detailed fields and relationships can be documented in the domain-specific diagrams.

### 3.2 Identity ERD

**File:** `identity-erd.mmd`

Represents authentication and access-related entities.

It should cover:

- Platform accounts.
- Organization accounts.
- Sessions.
- Roles.
- Permissions.
- Role assignments.
- Relevant account-to-organization relationships.
- Account-to-employee relationships.

The diagram must respect the approved identity architecture:

- Platform and organization accounts are separate authentication identities.
- Each organization account belongs to exactly one organization.
- An employee profile belongs to exactly one organization.
- An employee profile is associated with exactly one organization account.
- An organization account may have zero or one employee profile.

The physical storage design remains subject to database modeling.

### 3.3 Organization ERD

**File:** `organization-erd.mmd`

Represents organization administration entities.

It may include:

- Organizations.
- Organization settings.
- Departments.
- Designations.
- Work locations.
- Work schedules.
- Holidays.
- Attendance policies.
- Leave policies.
- Payroll settings.
- Organization-level configuration.

Only entities and relationships relevant to organization administration should be included.

### 3.4 Employee ERD

**File:** `employee-erd.mmd`

Represents employee identity within an organization and employee-related information.

It may include:

- Employee profiles.
- Employee documents.
- Employee history.
- Department assignments.
- Designation assignments.
- Work location assignments.
- Employment information.

Employee self-service screens do not necessarily require separate database entities. The diagram should represent actual domain entities rather than frontend pages or navigation sections.

### 3.5 Attendance ERD

**File:** `attendance-erd.mmd`

Represents attendance-related entities.

It may include:

- Attendance records.
- Attendance policies.
- Attendance adjustments.
- Attendance review records.
- Related employee references.

### 3.6 Leave ERD

**File:** `leave-erd.mmd`

Represents leave management entities.

It may include:

- Leave requests.
- Leave types.
- Leave policies.
- Leave balances.
- Leave history.
- Related employee references.

### 3.7 Payroll ERD

**File:** `payroll-erd.mmd`

Represents payroll-related entities.

It may include:

- Payroll records.
- Salary structures.
- Payroll settings.
- Payroll adjustments.
- Payslips.
- Related employee references.

---

## 4. Diagram Standards

All diagrams must follow these standards.

### 4.1 Format

- Use Mermaid ER diagram syntax.
- Store diagrams as `.mmd` files.
- Use clear and consistent entity names.
- Keep entity names consistent with the collection catalogue.
- Keep relationship labels meaningful.
- Avoid unnecessary visual complexity.

### 4.2 Entity representation

Each entity should identify its name and, when useful, its important conceptual attributes.

For example:

```mermaid
erDiagram
    ORGANIZATION {
        string id
        string name
        string status
    }
```

These attributes are illustrative, not approved database field definitions.

### 4.3 Relationship representation

Relationships should communicate:

- Source and target entities.
- Cardinality.
- Required or optional participation, when known.
- Relationship meaning.

Use Mermaid relationship notation only when the relationship has been reviewed sufficiently to justify the represented cardinality.

Do not invent cardinalities just to complete a diagram.

### 4.4 Ownership and tenant scope

Diagrams should make it possible to understand which entities are:

- Platform-owned.
- Organization-owned.
- Shared across the system.

Organization-owned entities must have a clear organization ownership path.

Use notes or consistent naming conventions when Mermaid ER notation alone cannot communicate ownership clearly.

### 4.5 Avoiding implementation assumptions

Do not automatically assume that every conceptual entity requires a separate MongoDB collection.

A conceptual entity may eventually be implemented as:

- A separate collection.
- An embedded document.
- An array or subdocument.
- A historical snapshot.
- A reference to another entity.

The physical implementation must be decided during database design.

---

## 5. Diagram Synchronization Rules

All diagrams must remain consistent with the architecture documentation.

When a relationship or entity changes:

1. Review the collection catalogue.
2. Review `relationships-and-constraints.md`.
3. Update the affected domain ERD.
4. Update `global-erd.mmd` when the change affects the overall system.
5. Check related diagrams for consistency.
6. Record important architecture decisions when required.

The relationship registry is the reference for approved relationship details.

The collection catalogue is the reference for the current entity and collection inventory.

The ERDs are visual representations of those documented decisions.

If a diagram conflicts with an approved relationship or collection definition, the written approved specification takes precedence until the diagram is corrected.

---

## 6. Diagram Status

Diagrams should use the following status labels in their documentation or accompanying notes:

| Status | Meaning |
|---|---|
| Conceptual | Represents an initial understanding of the domain |
| Under Review | Being reviewed for entities and relationships |
| Approved | Reviewed and accepted as the architecture reference |
| Superseded | Replaced by a newer approved version |

A conceptual diagram must not be presented as an approved physical database schema.

---

## 7. Open Decisions

The following items remain open until domain modeling is completed:

- Final entity list for each domain.
- Final entity attributes.
- Relationship cardinalities.
- Required and optional relationships.
- Historical assignment representation.
- Embedded document versus separate collection decisions.
- Exact database reference fields.
- Index and unique constraint requirements.
- Final physical database structure.

---

## 8. Completion Criteria

The ERD documentation can be considered ready for approval when:

- All major domain entities are represented.
- Entity ownership is clear.
- Organization ownership boundaries are visible.
- Important relationships are documented.
- Cardinalities match the approved relationship registry.
- Domain-specific diagrams are consistent with the global ERD.
- No unresolved critical architecture conflicts remain.

**Final Status:** Draft — conceptual diagrams and domain modeling are pending.
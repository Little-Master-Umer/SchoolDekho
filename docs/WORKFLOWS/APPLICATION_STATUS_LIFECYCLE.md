# Workflow: Application Status Lifecycle — SchoolDekho

This document details the finite state machine governing institutional applications on SchoolDekho.

---

## 1. State Machine Diagram

```mermaid
stateDiagram-v2
    [*] --> DRAFT : Representative starts application
    DRAFT --> SUBMITTED : Formally submitted with statutory documents
    
    SUBMITTED --> UNDER_REVIEW : Assigned to platform verification officer
    
    UNDER_REVIEW --> APPROVED : All statutory certificates & fee schedules verified
    UNDER_REVIEW --> ACTION_REQUIRED : Auditor notes expired certificates or missing data
    UNDER_REVIEW --> REJECTED : Disqualified / fraudulent claims / land title disputes
    
    ACTION_REQUIRED --> SUBMITTED : Representative uploads requested corrections
    
    APPROVED --> SUSPENDED : Temporary administrative unlisting / regulatory dispute
    SUSPENDED --> APPROVED : Re-instated following resolution
    
    APPROVED --> [*]
    REJECTED --> [*]
```

---

## 2. State Definitions & Transitions

| State | Visibility | Permitted Actor | Description & Trigger |
| :--- | :--- | :--- | :--- |
| **`DRAFT`** | Hidden | School Rep | Initial incomplete application saved by the institution. |
| **`SUBMITTED`** | Hidden | School Rep | Formal submission with uploaded documents; enters verification queue. |
| **`UNDER_REVIEW`** | Hidden | Auditor | Verification officer actively reviewing certificates and fee structures. |
| **`ACTION_REQUIRED`**| Hidden | Auditor | Auditor flagged specific deficiencies; representative must provide clarifications. |
| **`APPROVED`** | **Public** | Auditor | Institution successfully verified; published to search and directory. |
| **`REJECTED`** | Hidden | Auditor | Formally disqualified with mandatory explanation. |
| **`SUSPENDED`** | Hidden | Auditor | Previously approved institution temporarily removed from public view. |

---

## 3. Auditable History

Every state transition writes an immutable event into `ApplicationStatusHistory`:
- `schoolId`: References the school.
- `fromStatus`: Previous state (nullable on initial submission).
- `toStatus`: New state.
- `changedByUserId`: ID of the actor executing the change.
- `reason`: Mandatory text for rejections/corrections, explanatory for others.
- `createdAt`: ISO 8601 timestamp.

# Workflows & UML Diagrams

## 1. Task Lifecycle Workflow

```mermaid
stateDiagram-v2
    [*] --> New
    New --> Assigned: Supervisor Assigns
    Assigned --> InProgress: Engineer Accepts
    InProgress --> Submitted: Form Completed
    Submitted --> Approved: Supervisor Approves
    Submitted --> InProgress: Supervisor Rejects (Fix Required)
    Approved --> Paid: Finance Processes
    Paid --> Closed: System Archives
    Closed --> [*]
```

## 2. Store Issue Workflow

```mermaid
sequenceDiagram
    participant Eng as Field Engineer
    participant Store as Store Manager
    participant Sys as System
    participant DB as Database

    Eng->>Store: Request Equipment
    Store->>Sys: Scan Items (QR/Barcode)
    Sys->>DB: Check Availability
    DB-->>Sys: Available
    Sys->>DB: Update Owner -> Engineer
    Sys-->>Store: Confirm Issue
    Store-->>Eng: Handover Equipment
    Note over Eng, Sys: Engineer now responsible for items
```

## 3. EHS Compliance & Approval

```mermaid
sequenceDiagram
    participant Eng as Engineer
    participant App as Mobile App
    participant Sup as Supervisor
    participant Sys as Backend

    Eng->>App: Arrive at Site
    App->>Eng: Prompt EHS Checklist
    Eng->>App: Take PPE Photos & Submit
    App->>Sys: Upload Photos & Data
    Sys->>Sys: Auto-Score Risk
    alt Risk Score High
        Sys->>Sup: Alert: Unsafe Site
        Sup->>Eng: Stop Work / Instruct
    else Risk Score Low
        Sys->>Eng: Proceed with Task
    end
```

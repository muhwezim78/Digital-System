# Database Design & ERD

## 1. Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    USERS ||--o{ TASKS : "assigned_to"
    USERS ||--o{ STORE_TRANSACTIONS : "performs"
    USERS {
        uuid id PK
        string username
        string email
        string password_hash
        enum role "ADMIN, SUPERVISOR, ENGINEER, STORE, FINANCE"
        boolean is_active
        jsonb profile_data
        timestamp created_at
    }

    TASKS ||--o{ FORMS : "has"
    TASKS ||--o{ TASK_LOGS : "history"
    TASKS {
        uuid id PK
        string title
        string description
        enum type "INSTALL, TROUBLESHOOT, RETRIEVAL, EHS"
        enum status "NEW, ASSIGNED, IN_PROGRESS, SUBMITTED, APPROVED, PAID, CLOSED"
        uuid assigned_to_id FK
        uuid supervisor_id FK
        geometry location
        timestamp scheduled_at
        timestamp completed_at
    }

    FORMS ||--o{ FORM_RESPONSES : "contains"
    FORMS {
        uuid id PK
        uuid task_id FK
        string form_type
        jsonb form_data
        jsonb photos
        float score
        string supervisor_comments
        timestamp submitted_at
    }

    INVENTORY ||--o{ STORE_TRANSACTIONS : "involved_in"
    INVENTORY {
        uuid id PK
        string item_name
        string serial_number
        string qr_code
        enum status "IN_STORE, ISSUED, DAMAGED, LOST"
        timestamp last_updated
    }

    STORE_TRANSACTIONS {
        uuid id PK
        uuid engineer_id FK
        uuid item_id FK
        enum type "ISSUE, RETURN"
        timestamp transaction_date
    }

    PAYOUTS ||--o{ TASKS : "covers"
    PAYOUTS {
        uuid id PK
        uuid engineer_id FK
        float amount
        enum status "PENDING, APPROVED, PAID"
        string transaction_ref
        timestamp paid_at
    }
```

## 2. Table Definitions

### `users`
| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK, Default: uuid_generate_v4() | Unique User ID |
| email | VARCHAR(255) | UNIQUE, NOT NULL | Login Email |
| password_hash | VARCHAR | NOT NULL | Bcrypt hash |
| role | ENUM | NOT NULL | RBAC Role |
| full_name | VARCHAR | NOT NULL | Display Name |
| phone | VARCHAR | | Contact Number |

### `tasks`
| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | Unique Task ID |
| reference_id | VARCHAR | UNIQUE | Human readable ref (e.g., TSK-1001) |
| type | ENUM | NOT NULL | Task Category |
| status | ENUM | Default: 'NEW' | Workflow Status |
| assigned_to | UUID | FK -> users.id | Field Engineer |
| created_by | UUID | FK -> users.id | Supervisor/Admin |
| location_lat | FLOAT | | GPS Latitude |
| location_lng | FLOAT | | GPS Longitude |
| earning_potential | DECIMAL | | Estimated payout amount |

### `forms`
| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | Unique Form ID |
| task_id | UUID | FK -> tasks.id | Linked Task |
| data | JSONB | NOT NULL | Dynamic form fields (answers) |
| images | JSONB | | Array of S3 URLs |
| signature_url | VARCHAR | | Engineer Signature |
| supervisor_sign | VARCHAR | | Supervisor Signature |
| is_approved | BOOLEAN | Default: false | Approval flag |

### `inventory`
| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | Item ID |
| serial_no | VARCHAR | UNIQUE | Hardware Serial |
| model | VARCHAR | | Equipment Model |
| current_holder | UUID | FK -> users.id | Who has it now (User or Store) |

### `transactions` (Finance)
| Column | Type | Constraints | Description |
|---|---|---|---|
| id | UUID | PK | Transaction ID |
| task_id | UUID | FK -> tasks.id | Related Task |
| amount | DECIMAL | NOT NULL | Amount to pay |
| status | ENUM | Default: 'PENDING' | Payment Status |

## 3. Indexing Strategy

- **B-Tree Indexes**: On `users.email`, `tasks.status`, `tasks.assigned_to`, `inventory.serial_no`.
- **GIN Indexes**: On `forms.data` (JSONB) to allow searching within form responses.
- **GiST Indexes**: On `tasks.location` (PostGIS) for "Find tasks near me" queries.
- **Composite Indexes**: On `(tasks.assigned_to, tasks.status)` for filtering engineer dashboards.

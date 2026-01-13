# Backend API Specification

## 1. Authentication Module

### POST /auth/login
**Description**: Authenticate user and return JWT.
**Payload**:
```json
{
  "email": "engineer@example.com",
  "password": "securepassword"
}
```
**Response**:
```json
{
  "access_token": "eyJhbG...",
  "refresh_token": "eyJhbG...",
  "user": {
    "id": "uuid",
    "role": "ENGINEER",
    "name": "John Doe"
  }
}
```

### POST /auth/refresh
**Description**: Refresh access token.

## 2. Task Management Module

### GET /tasks
**Description**: List tasks with filters.
**Query Params**: `status`, `assigned_to`, `date_from`, `date_to`.
**Response**:
```json
[
  {
    "id": "uuid",
    "title": "Install Fiber at Site A",
    "status": "ASSIGNED",
    "location": { "lat": 1.2, "lng": 32.5 }
  }
]
```

### POST /tasks
**Description**: Create a new task (Admin/Supervisor).
**Payload**:
```json
{
  "title": "Site Survey",
  "type": "EHS",
  "assigned_to": "uuid-engineer",
  "location": { "lat": 1.2, "lng": 32.5 },
  "description": "Check safety compliance."
}
```

### PATCH /tasks/:id/status
**Description**: Update task status (e.g., Engineer accepts task).
**Payload**:
```json
{
  "status": "IN_PROGRESS",
  "location": { "lat": 1.201, "lng": 32.501 } // Capture location on update
}
```

## 3. Digital Forms Module

### GET /forms/schema/:type
**Description**: Get the JSON schema for a specific form type (e.g., `INSTALLATION`, `EHS`).

### POST /forms/submit
**Description**: Submit a completed form.
**Payload**:
```json
{
  "task_id": "uuid",
  "form_type": "INSTALLATION",
  "data": {
    "signal_strength": -45,
    "cable_length": 100,
    "checklist": ["checked", "checked"]
  },
  "photos": ["s3_url_1", "s3_url_2"],
  "signature": "s3_url_sig"
}
```

## 4. Store & Inventory Module

### POST /store/issue
**Description**: Issue equipment to an engineer.
**Payload**:
```json
{
  "engineer_id": "uuid",
  "items": [
    { "serial_number": "SN12345" },
    { "serial_number": "SN67890" }
  ]
}
```

### GET /store/inventory
**Description**: Check current stock levels.

## 5. Finance Module

### GET /finance/payouts
**Description**: List pending payouts for approval.

### POST /finance/approve
**Description**: Approve a payout for a task.
### UGX 
**Payload**:
```json
{
  "task_id": "uuid",
  "amount": 50.00,  
  "comments": "Approved for payment"
}
```

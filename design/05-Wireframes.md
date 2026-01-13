# Frontend Wireframes & UI Layouts

## 1. Mobile App (Field Engineer)

### A. Login Screen
- **Elements**: Logo, Email Input, Password Input, "Login" Button, "Forgot Password" Link.
- **Style**: Clean, branded background.

### B. Dashboard (Home)
- **Header**: Greeting, Sync Status (Online/Offline), Notification Bell.
- **Stats Cards**: "Today's Tasks", "Pending Uploads", "Earnings".
- **Action Buttons**: "Scan QR (Store)", "My Inventory".
- **Task List**: Scrollable list of assigned tasks with status badges (New, In Progress).

### C. Task Details & Forms
- **Header**: Task Title, ID, Address (with "Navigate" button).
- **Tabs**: "Details", "Forms", "History".
- **Form View**:
    - **Section 1**: Pre-work Photos (Camera trigger).
    - **Section 2**: Checklist (Toggles/Checkboxes).
    - **Section 3**: Technical Data (Inputs).
    - **Section 4**: Post-work Photos.
    - **Footer**: "Save Draft", "Submit", "Sign & Close".

### D. Store/Inventory
- **View**: List of currently held items.
- **Action**: "Receive Items" (Opens QR Scanner).

## 2. Web Portal (Supervisor / Admin)

### A. Main Dashboard
- **Map View**: Interactive map showing pins for all active engineers and tasks.
- **Widgets**:
    - "Urgent Escalations" (Red list).
    - "Today's Completion Rate" (Pie chart).
    - "Pending Approvals" (Count).

### B. Task Management
- **Table Columns**: ID, Title, Engineer, Status, Location, Time.
- **Filters**: Date Range, Region, Status.
- **Actions**: "Assign", "Re-assign", "Cancel".

### C. Approval Queue
- **Split View**:
    - **Left**: List of submitted forms.
    - **Right**: Form details, photos, and "Approve/Reject" buttons with comment box.

## 3. Web Portal (Finance)

### A. Payouts Dashboard
- **Table**: Engineer Name, Task Count, Total Amount, Status.
- **Actions**: "Select All", "Process Payment", "Export CSV".

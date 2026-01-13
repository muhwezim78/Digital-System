# Digital Field Operations System

A comprehensive enterprise system for digitizing field operations in telecom/engineering companies.

## Project Structure

```
Digital System/
├── design/                 # System design documents
│   ├── 01-System-Architecture.md
│   ├── 02-Database-ERD.md
│   ├── 03-API-Specification.md
│   ├── 04-Workflows-UML.md
│   ├── 05-Wireframes.md
│   ├── 06-Reporting-Security.md
│   ├── 07-Project-Proposal.md
│   └── 08-Full-Project-Proposal.md
├── backend/                # NestJS API
├── web/                    # Next.js Web Portal
├── mobile/                 # React Native Mobile App
└── docker-compose.yml      # Database & Redis
```

## Quick Start

### 1. Start Database
```bash
docker-compose up -d
```

### 2. Start Backend
```bash
cd backend
npm install
npm run start:dev
```

### 3. Start Web Portal
```bash
cd web
npm install
npm run dev
```

### 4. Start Mobile App
```bash
cd mobile
npm install
npm run android  # or npm run ios
```

## System Components

### Backend (Port 3000)
- **Auth**: JWT authentication with RBAC
- **Tasks**: Task creation, assignment, and tracking
- **Forms**: Digital form submission and approval
- **Store**: Inventory management
- **Finance**: Payout processing

### Web Portal (Port 3001)
- Supervisor and Admin dashboard
- Task management interface
- Approval queue
- Analytics and reporting

### Mobile App
- Field engineer interface
- Offline-first architecture
- Form completion
- Photo and signature capture

## Documentation
See the `design/` folder for complete system documentation including:
- System architecture
- Database design
- API specifications
- Workflows and diagrams
- Project proposals

## Tech Stack
- **Backend**: NestJS, TypeORM, PostgreSQL
- **Web**: Next.js, React, TailwindCSS
- **Mobile**: React Native, TypeScript
- **Infrastructure**: Docker, AWS

## License
MIT

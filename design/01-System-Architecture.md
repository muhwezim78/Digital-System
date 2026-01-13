# System Architecture - Digital Field Operations System

## 1. High-Level Architecture Overview

The system follows a **Client-Server Architecture** with a modular Monolithic Backend (NestJS) serving multiple clients (Mobile App, Web Portal). It leverages **AWS** for infrastructure, **PostgreSQL** for data persistence, and **Redis** for queue management and caching.

```mermaid
graph TD
    subgraph "Clients"
        Mobile[Mobile App (Android)]
        Web[Web Portal (React/Next.js)]
    end

    subgraph "Load Balancer & Proxy"
        Nginx[Nginx Reverse Proxy]
    end

    subgraph "Backend Services (NestJS)"
        API[Main API Gateway]
        Auth[Auth Module]
        Tasks[Task Module]
        Forms[Forms Module]
        Store[Store Module]
        Finance[Finance Module]
        Reports[Reporting Service]
    end

    subgraph "Data & Storage"
        DB[(PostgreSQL Database)]
        Redis[(Redis Cache & Queues)]
        S3[AWS S3 (File Storage)]
    end

    Mobile -->|HTTPS/REST| Nginx
    Web -->|HTTPS/REST| Nginx
    Nginx --> API
    API --> Auth
    API --> Tasks
    API --> Forms
    API --> Store
    API --> Finance
    API --> Reports
    
    Tasks --> DB
    Forms --> DB
    Store --> DB
    Finance --> DB
    
    Forms --> S3
    Reports --> Redis
    Tasks --> Redis
```

## 2. Component Details

### A. Backend (Node.js / NestJS)
- **Framework**: NestJS (Modular, Scalable, TypeScript).
- **Architecture**: Modular Monolith.
- **Key Modules**:
    - `AuthModule`: Handles JWT generation, validation, and RBAC guards.
    - `TaskModule`: Manages task lifecycle, assignment, and geo-tracking.
    - `FormModule`: Handles dynamic form submission, validation, and scoring.
    - `StoreModule`: Manages inventory, equipment issuance, and returns.
    - `FinanceModule`: Tracks earnings, approvals, and payouts.
    - `NotificationModule`: Handles Push (FCM), SMS, and Email via Queues.
- **Queues**: BullMQ (Redis) for background jobs (Report generation, Image compression, Email sending).

### B. Database (PostgreSQL)
- **ORM**: TypeORM or Prisma.
- **Features**:
    - Spatial indexing (PostGIS) for location tracking.
    - JSONB columns for flexible form data storage.
    - ACID compliance for financial transactions.

### C. Mobile App (React Native / Android)
- **Framework**: React Native.
- **Offline-First Strategy**:
    - Local Database: **WatermelonDB** or **SQLite**.
    - Sync Engine: Background sync worker to push changes when online.
- **Key Features**:
    - Camera integration (Photo capture with timestamps/watermarks).
    - Geolocation tracking.
    - Signature capture.
    - QR/Barcode scanning for inventory.

### D. Web Portal (React / Next.js)
- **Framework**: Next.js (for SSR and SEO) or Vite (SPA).
- **UI Library**: TailwindCSS + ShadcnUI or Material UI.
- **Features**:
    - Interactive Dashboards (Recharts/Chart.js).
    - Data Tables with filtering/export.
    - Map view for Engineer tracking (Leaflet/Google Maps).

## 3. Infrastructure & Deployment (AWS)

- **Compute**: AWS EC2 (t3.medium) or ECS Fargate for containerized deployment.
- **Database**: AWS RDS for PostgreSQL (Multi-AZ for high availability).
- **Storage**: AWS S3 for storing form images and generated reports.
- **Caching/Queues**: AWS ElastiCache (Redis) or self-hosted Redis on EC2.
- **CI/CD**: GitHub Actions -> Docker Build -> Push to ECR -> Deploy to EC2/ECS.
- **Monitoring**: PM2 (logs), CloudWatch, or Sentry for error tracking.

## 4. Security Architecture

- **Authentication**: JWT (JSON Web Tokens) with short expiry and Refresh Tokens.
- **Authorization**: Role-Based Access Control (RBAC) using NestJS Guards.
    - Roles: `ADMIN`, `SUPERVISOR`, `STORE_MANAGER`, `FINANCE`, `ENGINEER`.
- **Data Protection**:
    - TLS/SSL for data in transit.
    - Bcrypt hashing for passwords.
    - Signed URLs for S3 file access.
- **Network**:
    - Backend sits in a private subnet (if using VPC).
    - Nginx handles rate limiting and DDOS protection.

# Reporting, Security & Deployment

## 1. Reporting Templates

### A. Daily Task Summary (Email)
**Subject**: Daily Operations Report - [Date]
**Body**:
- **Total Tasks Scheduled**: [Count]
- **Completed**: [Count] ([%])
- **Escalated/Failed**: [Count]
- **Top Performer**: [Engineer Name]

### B. Monthly Revenue Report (PDF)
**Sections**:
1. **Executive Summary**: Total Payouts vs. Revenue Generated.
2. **Regional Breakdown**: Table showing performance by region.
3. **Expense Analysis**: Equipment costs + Engineer payouts.

## 2. Security & Audit Compliance

### A. Authentication & Access
- **JWT**: Expiry set to 15 minutes. Refresh tokens valid for 7 days.
- **RBAC**: Strict middleware guards on all API routes.
- **MFA**: Optional for Admin/Finance roles (TOTP).

### B. Data Protection
- **Encryption**: AES-256 for sensitive data at rest (if required).
- **SSL/TLS**: Enforced for all connections.
- **Audit Logs**: All `POST`, `PATCH`, `DELETE` actions logged to `audit_logs` table with `user_id`, `ip_address`, `action`, `timestamp`.

## 3. Deployment Guide

### A. Infrastructure Setup (AWS)
1. **VPC**: Create private and public subnets.
2. **RDS**: Launch PostgreSQL instance in private subnet.
3. **Redis**: Launch ElastiCache cluster.
4. **EC2/ECS**: Launch application servers in private subnet, accessible only via Load Balancer.

### B. CI/CD Pipeline (GitHub Actions)
1. **Test**: Run unit and e2e tests.
2. **Build**: Build Docker image.
3. **Push**: Push to AWS ECR.
4. **Deploy**: Update ECS Service / Pull on EC2.

### C. Nginx Configuration
- Reverse proxy to NestJS (Port 3000).
- SSL Termination (Let's Encrypt / AWS ACM).
- Gzip compression enabled.
- Client body size limit increased (for photo uploads).

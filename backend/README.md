# Digital Field Operations System - Backend

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Start Database (Docker)
```bash
cd ..
docker-compose up -d
```

### 3. Configure Environment
Copy `.env.example` to `.env` and update values if needed:
```bash
cp .env.example .env
```

### 4. Run Development Server
```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user

### Health Check
- `GET /health` - Check API status

## Project Structure
```
src/
├── auth/              # Authentication module
├── tasks/             # Task management
├── forms/             # Digital forms
├── store/             # Inventory management
├── finance/           # Payouts & finance
└── common/            # Shared entities, guards, decorators
```

## Tech Stack
- NestJS (Node.js framework)
- TypeORM (ORM)
- PostgreSQL (Database)
- JWT (Authentication)
- bcrypt (Password hashing)

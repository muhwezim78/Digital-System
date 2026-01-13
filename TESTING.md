# Testing Guide - Digital Field Operations System

## Testing Strategy

### 1. Unit Tests (Backend)

#### Setup
```bash
cd backend
npm install --save-dev jest @nestjs/testing supertest
```

#### Example: Auth Service Test
```typescript
// src/auth/auth.service.spec.ts
import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../common/entities/user.entity';
import { JwtService } from '@nestjs/jwt';

describe('AuthService', () => {
  let service: AuthService;

  const mockUserRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(() => 'test-token'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should register a new user', async () => {
    const registerDto = {
      email: 'test@example.com',
      password: 'password123',
      fullName: 'Test User',
    };

    mockUserRepository.findOne.mockResolvedValue(null);
    mockUserRepository.create.mockReturnValue(registerDto);
    mockUserRepository.save.mockResolvedValue({ id: '1', ...registerDto });

    const result = await service.register(registerDto);

    expect(result).toHaveProperty('accessToken');
    expect(result.user.email).toBe(registerDto.email);
  });
});
```

#### Run Tests
```bash
npm test
npm test -- --coverage
```

### 2. Integration Tests (API)

#### Example: Tasks API Test
```typescript
// test/tasks.e2e-spec.ts
import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Tasks (e2e)', () => {
  let app: INestApplication;
  let authToken: string;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    // Login to get token
    const loginRes = await request(app.getHttpServer())
      .post('/auth/login')
      .send({ email: 'admin@example.com', password: 'admin123' });
    
    authToken = loginRes.body.accessToken;
  });

  it('/tasks (GET)', () => {
    return request(app.getHttpServer())
      .get('/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .expect(200)
      .expect((res) => {
        expect(Array.isArray(res.body)).toBe(true);
      });
  });

  it('/tasks (POST)', () => {
    return request(app.getHttpServer())
      .post('/tasks')
      .set('Authorization', `Bearer ${authToken}`)
      .send({
        title: 'Test Task',
        type: 'INSTALLATION',
        description: 'Test description',
      })
      .expect(201)
      .expect((res) => {
        expect(res.body).toHaveProperty('id');
        expect(res.body.title).toBe('Test Task');
      });
  });

  afterAll(async () => {
    await app.close();
  });
});
```

### 3. User Acceptance Testing (UAT)

#### Test Scenarios

**Scenario 1: Field Engineer Workflow**
1. Login as field engineer
2. View assigned tasks
3. Accept a task
4. Complete digital form with photos
5. Submit form
6. Verify task status updated

**Scenario 2: Supervisor Approval**
1. Login as supervisor
2. View pending approvals
3. Review submitted form
4. Approve/reject form
5. Verify engineer notification

**Scenario 3: Store Management**
1. Login as store manager
2. Add new inventory item
3. Issue equipment to engineer
4. Verify engineer can see issued items
5. Process equipment return

#### UAT Checklist
- [ ] All user roles can login
- [ ] Task creation and assignment works
- [ ] Forms can be completed offline (mobile)
- [ ] Photos upload correctly
- [ ] Approval workflow functions
- [ ] Finance payouts calculate correctly
- [ ] Reports generate and email successfully
- [ ] Inventory tracking accurate

### 4. Performance Testing

#### Load Testing with Artillery
```yaml
# load-test.yml
config:
  target: 'http://localhost:3000'
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - name: 'Get Tasks'
    flow:
      - post:
          url: '/auth/login'
          json:
            email: 'test@example.com'
            password: 'password123'
          capture:
            - json: '$.accessToken'
              as: 'token'
      - get:
          url: '/tasks'
          headers:
            Authorization: 'Bearer {{ token }}'
```

```bash
npm install -g artillery
artillery run load-test.yml
```

### 5. Security Testing

#### Checklist
- [ ] SQL Injection prevention (TypeORM parameterized queries)
- [ ] XSS prevention (React escaping)
- [ ] CSRF protection
- [ ] JWT token expiration
- [ ] Password hashing (bcrypt)
- [ ] HTTPS enforcement
- [ ] Rate limiting
- [ ] Input validation

#### Tools
```bash
# OWASP ZAP for vulnerability scanning
# npm audit for dependency vulnerabilities
npm audit
npm audit fix
```

## Test Data Setup

### Seed Database
```typescript
// scripts/seed.ts
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { AuthService } from '../src/auth/auth.service';
import { UserRole } from '../src/common/entities/user.entity';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const authService = app.get(AuthService);

  // Create test users
  await authService.register({
    email: 'admin@example.com',
    password: 'admin123',
    fullName: 'Admin User',
    role: UserRole.ADMIN,
  });

  await authService.register({
    email: 'engineer@example.com',
    password: 'engineer123',
    fullName: 'Field Engineer',
    role: UserRole.ENGINEER,
  });

  console.log('Test data seeded successfully');
  await app.close();
}

bootstrap();
```

## Continuous Testing

### Pre-commit Hooks
```bash
npm install --save-dev husky lint-staged

# package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged"
    }
  },
  "lint-staged": {
    "*.ts": ["eslint --fix", "npm test -- --findRelatedTests"]
  }
}
```

## Test Coverage Goals
- **Unit Tests**: > 80% coverage
- **Integration Tests**: All critical API endpoints
- **E2E Tests**: Main user workflows
- **Performance**: < 200ms API response time

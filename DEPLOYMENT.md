# Deployment Guide - Digital Field Operations System

## AWS Deployment Architecture

### Infrastructure Components
- **EC2 Instance**: t3.medium (2 vCPU, 4GB RAM)
- **RDS PostgreSQL**: db.t3.micro (Multi-AZ for production)
- **ElastiCache Redis**: cache.t3.micro
- **S3 Bucket**: For file storage (forms, photos)
- **Application Load Balancer**: For HTTPS termination
- **Route 53**: DNS management

## Step-by-Step Deployment

### 1. AWS Setup

#### Create RDS PostgreSQL Instance
```bash
aws rds create-db-instance \
  --db-instance-identifier digital-ops-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username admin \
  --master-user-password YourSecurePassword \
  --allocated-storage 20 \
  --vpc-security-group-ids sg-xxxxx \
  --db-subnet-group-name your-subnet-group \
  --backup-retention-period 7 \
  --multi-az
```

#### Create S3 Bucket
```bash
aws s3 mb s3://digital-ops-files-prod
aws s3api put-bucket-versioning \
  --bucket digital-ops-files-prod \
  --versioning-configuration Status=Enabled
```

### 2. EC2 Instance Setup

#### Launch EC2 Instance
```bash
# Use Amazon Linux 2 or Ubuntu 22.04
# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install Docker
sudo apt-get update
sudo apt-get install -y docker.io docker-compose
sudo usermod -aG docker $USER

# Install PM2
sudo npm install -g pm2
```

### 3. Application Deployment

#### Clone and Build Backend
```bash
cd /opt
sudo git clone https://github.com/your-org/digital-ops.git
cd digital-ops/backend
sudo npm install
sudo npm run build

# Create production .env
sudo nano .env
# Add production values:
# DB_HOST=your-rds-endpoint.rds.amazonaws.com
# DB_PORT=5432
# DB_USERNAME=admin
# DB_PASSWORD=YourSecurePassword
# DB_NAME=digital_ops
# JWT_SECRET=your-production-secret
# AWS_S3_BUCKET=digital-ops-files-prod
```

#### Start with PM2
```bash
pm2 start dist/main.js --name digital-ops-api
pm2 save
pm2 startup
```

### 4. Nginx Configuration

```nginx
server {
    listen 80;
    server_name api.digitalops.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

### 5. SSL Certificate (Let's Encrypt)
```bash
sudo apt-get install certbot python3-certbot-nginx
sudo certbot --nginx -d api.digitalops.com
```

## CI/CD Pipeline (GitHub Actions)

### `.github/workflows/deploy.yml`
```yaml
name: Deploy to Production

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          cd backend
          npm ci
      
      - name: Run tests
        run: |
          cd backend
          npm test
      
      - name: Build
        run: |
          cd backend
          npm run build
      
      - name: Deploy to EC2
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.EC2_HOST }}
          username: ubuntu
          key: ${{ secrets.EC2_SSH_KEY }}
          script: |
            cd /opt/digital-ops
            git pull
            cd backend
            npm install
            npm run build
            pm2 restart digital-ops-api
```

## Monitoring & Logging

### PM2 Monitoring
```bash
pm2 monit
pm2 logs digital-ops-api
```

### CloudWatch Integration
```bash
# Install CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb
sudo dpkg -i amazon-cloudwatch-agent.deb
```

## Backup Strategy

### Database Backups
- RDS automated backups (7-day retention)
- Manual snapshots before major updates

### Application Backups
```bash
# Backup script
#!/bin/bash
DATE=$(date +%Y%m%d)
tar -czf /backups/digital-ops-$DATE.tar.gz /opt/digital-ops
aws s3 cp /backups/digital-ops-$DATE.tar.gz s3://digital-ops-backups/
```

## Scaling Considerations

### Horizontal Scaling
- Use Auto Scaling Groups for EC2 instances
- Application Load Balancer for traffic distribution
- ElastiCache for session management

### Database Scaling
- Read replicas for read-heavy workloads
- Connection pooling (already configured in TypeORM)

## Security Checklist

- [ ] Enable VPC with private subnets
- [ ] Configure Security Groups (allow only necessary ports)
- [ ] Enable RDS encryption at rest
- [ ] Use IAM roles for EC2 S3 access
- [ ] Enable CloudTrail for audit logging
- [ ] Configure WAF rules on ALB
- [ ] Rotate secrets regularly
- [ ] Enable MFA for AWS root account

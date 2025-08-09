# AI Code Quality & Compliance Assistant

A production-ready MVP for automated code quality scanning and compliance checking with GitHub integration.

## Architecture

- **Frontend**: Next.js 14 + shadcn/ui (responsive admin dashboard)
- **Backend**: FastAPI (REST API + GitHub webhook handling)
- **Worker**: Celery tasks for running scanners and processing SARIF
- **Database**: PostgreSQL (Supabase-compatible schema)
- **Queue**: Redis (Upstash-compatible)
- **Auth**: Supabase Auth with GitHub OAuth
- **Integrations**: GitHub App for PR webhooks, comments, and status checks

## Project Structure

```
ai-code-qa/
├── apps/
│   ├── web/        # Next.js 14 frontend with shadcn/ui
│   ├── api/        # FastAPI backend
│   └── worker/     # Celery worker for scans
├── infra/
│   ├── docker/     # Dockerfiles
│   └── compose/    # Docker Compose configs
├── packages/
│   └── shared/     # Shared types/schemas (optional)
└── README.md
```

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Node.js 18+ (for frontend development)
- Python 3.11+ (for backend development)

### Environment Variables

Create the following environment files:

#### `.env.api` (Backend)
```env
DATABASE_URL=postgresql+psycopg2://user:password@localhost:5432/sentinel_qa
REDIS_URL=redis://localhost:6379/0
GITHUB_APP_ID=your_github_app_id
GITHUB_APP_PRIVATE_KEY_BASE64=your_base64_encoded_private_key
GITHUB_WEBHOOK_SECRET=your_webhook_secret
SUPABASE_JWT_SECRET=your_supabase_jwt_secret
PUBLIC_DASHBOARD_URL=http://localhost:3000
```

#### `.env.worker` (Worker)
```env
DATABASE_URL=postgresql+psycopg2://user:password@localhost:5432/sentinel_qa
REDIS_URL=redis://localhost:6379/0
GITHUB_APP_ID=your_github_app_id
GITHUB_APP_PRIVATE_KEY_BASE64=your_base64_encoded_private_key
```

#### `.env.local` (Frontend)
```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Local Development

1. **Start backend services**:
   ```bash
   docker compose -f infra/compose/docker-compose.yml up --build
   ```

2. **Start frontend**:
   ```bash
   cd apps/web
   npm install
   npm run dev
   ```

3. **Access the application**:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

### Database Setup

The database schema will be automatically created via Alembic migrations when the API starts.

To seed with sample data:
```bash
cd apps/api
python -m scripts.seed_data
```

## Features

### Dashboard Pages

- **Overview**: Metrics, compliance coverage, latest scan runs
- **Repositories**: Connected GitHub repositories
- **Pull Requests**: PR status and scan results
- **Scan Runs**: Detailed scan history with filters
- **Findings**: Security findings with autofix options
- **Policies**: Compliance policies and thresholds
- **Compliance Reports**: Generated compliance reports
- **Settings**: GitHub App configuration and user settings

### Security Scanners

The worker integrates multiple security scanners:

- **Semgrep**: SAST analysis
- **Bandit**: Python security linting
- **ESLint**: JavaScript/TypeScript linting
- **Gitleaks**: Secret detection
- **Trivy**: Dependency and container scanning
- **Hadolint**: Dockerfile linting
- **Checkov**: Infrastructure as Code scanning
- **OSV-Scanner**: Open source vulnerability scanning

### Compliance Modes

- **Standard**: Basic security scanning
- **PCI**: Payment Card Industry compliance
- **HIPAA**: Healthcare compliance requirements

## Deployment

### Frontend (Vercel)

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main

### Backend + Worker (Railway/Fly.io)

1. Deploy API service with environment variables
2. Deploy worker service with same environment variables
3. Ensure both services can access the same Redis and PostgreSQL instances

### Database (Supabase)

1. Create new Supabase project
2. Run the SQL schema from `apps/api/alembic/versions/`
3. Enable GitHub OAuth in Supabase Auth settings

### Queue (Upstash Redis)

1. Create Upstash Redis instance
2. Use the connection URL in `REDIS_URL` environment variable

### GitHub App

1. Create GitHub App with required permissions
2. Set webhook URL to `https://your-api-domain/webhooks/github`
3. Configure environment variables with App ID and private key

## API Documentation

Once running, visit http://localhost:8000/docs for interactive API documentation.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

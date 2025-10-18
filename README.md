# Asentyx Marketing Solution

A full-stack social media marketing automation software that adapts and posts ad content across multiple platforms (Instagram, Facebook, TikTok, LinkedIn, WhatsApp, YouTube).

## Features

- **Multi-Platform Integration**: Connects to multiple social media platforms via OAuth
- **Content Adaptation**: Automatically adjusts media for each platform's requirements
- **Automated Posting**: Schedule posts across multiple platforms
- **Analytics Dashboard**: Track post performance with metrics like likes, comments, views
- **User Management**: Admin and marketer roles with different permissions
- **Cloud Storage**: Media stored in cloud storage (AWS S3 or Azure Blob)
- **Secure Authentication**: JWT and OAuth2 for secure access

## Tech Stack

- **Backend**: NestJS (TypeScript)
- **Database**: PostgreSQL with Prisma ORM
- **Storage**: AWS S3 or Azure Blob Storage
- **Authentication**: JWT + OAuth2
- **Scheduler**: NestJS Scheduler (CRON jobs)
- **APIs**: Meta Graph API, TikTok Business API, LinkedIn Marketing API, YouTube Data API, WhatsApp Cloud API

## Project Structure

```
backend/
├── prisma/                  # Database schema and migrations
├── src/
│   ├── common/              # Shared utilities and services
│   ├── config/              # Environment configuration
│   ├── constants/           # Application constants
│   ├── dtos/                # Data Transfer Objects
│   ├── interfaces/          # TypeScript interfaces
│   ├── modules/             # Application modules
│   │   ├── analytics/       # Analytics module
│   │   ├── auth/            # Authentication module
│   │   ├── content/         # Content management module
│   │   ├── platforms/       # Platform-specific modules
│   │   │   ├── facebook/    # Facebook integration
│   │   │   ├── instagram/   # Instagram integration
│   │   │   ├── linkedin/    # LinkedIn integration
│   │   │   ├── tiktok/      # TikTok integration
│   │   │   ├── whatsapp/    # WhatsApp integration
│   │   │   └── youtube/     # YouTube integration
│   │   ├── scheduler/       # Post scheduling module
│   │   └── users/           # User management module
│   ├── repositories/        # Data access layer
│   ├── app.controller.ts    # Main application controller
│   ├── app.module.ts        # Main application module
│   ├── app.service.ts       # Main application service
│   └── main.ts              # Application entry point
└── test/                    # Tests
```

## Getting Started

### Prerequisites

- Node.js (v16+)
- PostgreSQL
- AWS or Azure account for cloud storage

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/marketingsolution.git
cd marketingsolution/backend
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables by copying the example file:
```bash
cp .env.example .env
```

4. Update the `.env` file with your database and cloud storage credentials

5. Generate the Prisma client:
```bash
npx prisma generate
```

6. Run database migrations:
```bash
npx prisma migrate dev
```

### Running the Application

#### Development Mode

```bash
npm run start:dev
```

#### Production Mode

```bash
npm run build
npm run start:prod
```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login and get JWT token

### Users

- `GET /api/users/me` - Get current user profile
- `PUT /api/users/me` - Update user profile

### Social Accounts

- `GET /api/social-accounts` - Get all connected social accounts
- `POST /api/social-accounts/connect/:platform` - Connect a new social account
- `DELETE /api/social-accounts/:id` - Disconnect a social account

### Content

- `POST /api/content` - Create new content
- `GET /api/content` - Get all content
- `GET /api/content/:id` - Get content by ID
- `PUT /api/content/:id` - Update content
- `DELETE /api/content/:id` - Delete content

### Campaigns

- `POST /api/campaigns` - Create new campaign
- `GET /api/campaigns` - Get all campaigns
- `GET /api/campaigns/:id` - Get campaign by ID
- `PUT /api/campaigns/:id` - Update campaign
- `DELETE /api/campaigns/:id` - Delete campaign

### Posts

- `POST /api/posts/schedule` - Schedule a post
- `GET /api/posts` - Get all posts
- `GET /api/posts/:id` - Get post by ID

### Analytics

- `GET /api/analytics/dashboard` - Get dashboard analytics
- `GET /api/analytics/posts/:id` - Get analytics for a specific post

## License

This project is licensed under the MIT License.

## Acknowledgements

- NestJS Team
- All integrated social media platforms' APIs

---

**Powered by Asentyx**
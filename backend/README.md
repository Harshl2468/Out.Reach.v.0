# OutreachHub Backend

Node.js, Express, MongoDB, Mongoose, JWT, and ES modules implementation for the OutreachHub learning project.

## Requirements

- Node.js 18 or newer
- MongoDB running locally or a MongoDB Atlas connection string
- npm

## Setup

```powershell
cd C:\Users\harsh\Documents\Kevit\Assenment-2\backend
npm install
Copy-Item .env.example .env
```

Edit `.env` and set `JWT_SECRET` to a long random value. For local MongoDB, keep:

```text
MONGO_URI=mongodb://127.0.0.1:27017/outreachhub
```

Create the initial administrator:

```powershell
$env:ADMIN_NAME="Admin"
$env:ADMIN_EMAIL="admin@outreachhub.local"
$env:ADMIN_PASSWORD="Admin@12345"
npm run create-admin
```

Start the server:

```powershell
npm start
```

Development mode:

```powershell
npm run dev
```

## Health check

```text
GET http://localhost:5000/health
```

## Authentication

Send protected requests with:

```text
Authorization: Bearer <token>
X-Workspace-ID: <workspace-id>
```

The workspace header is optional when the JWT already contains a selected workspace. Login can accept `workspaceId` directly. If the user belongs to multiple workspaces and no workspace is supplied, login returns HTTP 409 with `WORKSPACE_SELECTION_REQUIRED` and the available workspaces.

Logout is successful but stateless: the frontend must remove its saved token.

## Roles

- `admin`: manages workspaces and workspace users
- `Editor`: reads and changes workspace resources
- `Viewer`: reads workspace resources only

## API groups

| Group | Base path |
|---|---|
| Authentication | `/api/auth` |
| Workspaces | `/api/workspaces` |
| Contacts | `/api/contacts` |
| Message templates | `/api/templates` |
| Campaigns | `/api/campaigns` |
| Dashboard | `/api/dashboard` |

Main endpoints:

- `POST /api/auth/login`
- `POST /api/auth/logout`
- Workspaces: `GET`, `POST`, `GET/:id`, `PUT/:id`, `DELETE/:id`
- Workspace users: `/api/workspaces/:workspaceId/users`
- Contacts: `/api/contacts` and `/api/contacts/:id`
- Templates: `/api/templates` and `/api/templates/:id`
- Campaigns: `/api/campaigns`, `/api/campaigns/:id/copy`, `/api/campaigns/:id/launch`, `/api/campaigns/:id/messages`
- Dashboard: `/api/dashboard/summary`, `/campaigns/daily`, `/messages/daily`, `/contacts/daily`, `/campaigns/recent`, `/tags/top`

## Contact query parameters

```text
GET /api/contacts?page=1&limit=20&search=Harsh&field=name&sort=name&tag=priority
```

Allowed `sort` values are `name`, `-name`, `createdAt`, `-createdAt`, `company`, and `-company`.

## Data isolation

Contacts, templates, campaigns, campaign messages, and dashboard queries are scoped by `workspaceId`. This prevents one workspace from reading or changing another workspace's resources.

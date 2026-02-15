# VCH POS - Project Documentation for AI Agents

## Project Overview

**VCH POS** is a Point of Sale (POS) system with a role-based authentication system. It is a full-stack web application consisting of:

- **Backend**: Go (Golang) REST API using Gin framework
- **Frontend**: React 19 SPA built with Vite
- **Database**: MySQL with GORM ORM
- **Authentication**: JWT-based with access/refresh token pattern

The application supports two user roles: `admin` and `kasir` (cashier).

---

## Technology Stack

### Backend
| Component | Technology |
|-----------|------------|
| Language | Go 1.24.4 |
| Web Framework | Gin v1.11.0 |
| Database | MySQL |
| ORM | GORM v1.31.1 |
| Authentication | JWT (golang-jwt/jwt/v5) |
| Password Hashing | bcrypt (golang.org/x/crypto) |
| CORS | gin-contrib/cors |
| Environment Config | godotenv |

### Frontend
| Component | Technology |
|-----------|------------|
| Framework | React 19.2.0 |
| Build Tool | Vite 7.3.1 |
| Styling | Tailwind CSS 4.1.18 |
| Icons | Material Icons Outlined, Font Awesome 6.4.0 |
| Font | Inter (Google Fonts) |
| Linting | ESLint 9 with React Hooks plugin |

---

## Project Structure

```
.
├── backend/
│   ├── cmd/
│   │   ├── server/           # Main server entry point
│   │   │   └── main.go
│   │   └── migrate/          # Database migration tool
│   │       └── main.go
│   ├── internal/
│   │   ├── config/           # Configuration files
│   │   ├── database/         # Database connection & seeding
│   │   │   └── db.go
│   │   ├── handler/          # HTTP handlers (controllers)
│   │   │   └── auth_handler.go
│   │   ├── middleware/       # Authentication middleware
│   │   │   └── auth_middleware.go
│   │   ├── model/            # Data models
│   │   │   └── user.go
│   │   ├── repository/       # Data access layer
│   │   │   └── user_repository.go
│   │   ├── service/          # Business logic layer
│   │   │   └── auth_service.go
│   │   └── util/             # JWT utilities
│   │       └── jwt.go
│   ├── .env                  # Environment variables
│   ├── go.mod                # Go module definition
│   └── go.sum                # Go dependency checksums
│
└── frontend/
    ├── public/               # Static assets
    ├── src/
    │   ├── assets/           # Images, icons
    │   ├── components/       # Reusable components
    │   │   ├── Alert.jsx
    │   │   ├── layout/       # Layout components
    │   │   │   ├── AdminLayout.jsx
    │   │   │   ├── Header.jsx
    │   │   │   └── Sidebar.jsx
    │   │   └── ui/           # UI components
    │   │       └── StatCard.jsx
    │   ├── pages/            # Page components
    │   │   ├── Login.jsx
    │   │   └── admin/
    │   │       └── Dashboard.jsx
    │   ├── App.jsx           # Main app component
    │   ├── index.css         # Global styles
    │   └── main.jsx          # Entry point
    ├── index.html            # HTML template
    ├── package.json          # NPM dependencies
    ├── vite.config.js        # Vite configuration
    ├── tailwind.config.js    # Tailwind CSS configuration
    ├── postcss.config.js     # PostCSS configuration
    └── eslint.config.js      # ESLint configuration
```

---

## Backend Architecture

The backend follows a layered architecture pattern:

1. **Handler Layer**: HTTP request/response handling (Gin handlers)
2. **Service Layer**: Business logic implementation
3. **Repository Layer**: Database operations abstraction
4. **Model Layer**: Data structures (GORM models)
5. **Middleware Layer**: Authentication and authorization

### Key Backend Files

- `cmd/server/main.go`: Application entry point, sets up routes and middleware
- `internal/database/db.go`: Database connection and auto-migration with seeding
- `internal/handler/auth_handler.go`: Login, register, refresh token endpoints
- `internal/service/auth_service.go`: Authentication business logic
- `internal/repository/user_repository.go`: User data access
- `internal/middleware/auth_middleware.go`: JWT validation and role checking
- `internal/util/jwt.go`: Token generation and validation

### API Endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/health` | Health check | No |
| POST | `/api/admin/login` | Admin login | No |
| POST | `/api/register` | User registration | No |
| POST | POST | `/api/refresh` | Refresh access token (returns new access_token + refresh_token) | No |
| GET | `/api/admin/dashboard` | Admin dashboard data | Yes (Admin only) |
| GET | `/api/admin/users` | List users (pagination, search, role filter) | Yes (Admin only) |
| POST | `/api/admin/users` | Create new user | Yes (Admin only) |
| GET | `/api/admin/users/:id` | Get user detail | Yes (Admin only) |
| PUT | `/api/admin/users/:id` | Update user info | Yes (Admin only) |
| DELETE | `/api/admin/users/:id` | Delete user | Yes (Admin only) |
| PUT | `/api/admin/users/:id/password` | Change user password | Yes (Admin only) |
| PUT | `/api/admin/users/:id/toggle` | Toggle active status | Yes (Admin only) |

### Frontend Routes

| Route | Component | Access | Description |
|-------|-----------|--------|-------------|
| `/login` | Login.jsx | Public | Admin login page |
| `/admin/dashboard` | Dashboard.jsx | Protected | Admin dashboard overview |
| `/admin/inventory/category` | (placeholder) | Protected | Product category management |
| `/admin/inventory/product` | (placeholder) | Protected | Product management |
| `/admin/users` | Users.jsx | Protected | User management (Admin/Kasir) with CRUD |
| `/admin/shift` | (placeholder) | Protected | Shift management |
| `/admin/transaction` | (placeholder) | Protected | Transaction history |

### Backend Architecture Patterns

**Response Helper (`util/response`)**
Standardized API response format:
```json
{
  "status": "success|error",
  "message": "Description",
  "data": { ... },
  "meta": { "page": 1, "limit": 10, "total": 100, "pages": 10 }
}
```
Helper functions:
- `response.Success(c, message, data)` - HTTP 200
- `response.Created(c, message, data)` - HTTP 201
- `response.WithPagination(c, message, data, page, limit, total)` - HTTP 200 with meta
- `response.BadRequest(c, message)` - HTTP 400
- `response.NotFound(c, message)` - HTTP 404
- `response.InternalServerError(c, message)` - HTTP 500

**Schema Package (`schema/request.go`)**
All request DTOs centralized:
- `CreateUserRequest`, `UpdateUserRequest`, `UpdatePasswordRequest`
- Service layer accepts struct directly: `CreateUser(req *schema.CreateUserRequest)`

### Admin Dashboard Components

| Component | Location | Description |
|-----------|----------|-------------|
| AdminLayout | `components/layout/AdminLayout.jsx` | Main layout wrapper with auth check |
| Sidebar | `components/layout/Sidebar.jsx` | Navigation sidebar with expandable menu |
| Header | `components/layout/Header.jsx` | Top header with user profile |
| StatCard | `components/ui/StatCard.jsx` | Reusable statistics card |
| **Pagination** | `components/ui/Pagination.jsx` | Reusable pagination with page numbers |
| Dashboard | `pages/admin/Dashboard.jsx` | Dashboard page with stats, chart, transactions |

### User Management Components

| Component | Location | Description |
|-----------|----------|-------------|
| Users | `pages/admin/Users.jsx` | User list with table, search, pagination, role filter |
| AddUserModal | `components/modals/AddUserModal.jsx` | Create user (all fields + confirm password + role select) |
| EditUserModal | `components/modals/EditUserModal.jsx` | Edit user info (can change role, toggle active) |
| ChangePasswordModal | `components/modals/ChangePasswordModal.jsx` | Change password with confirm |
| ConfirmationModal | `components/modals/ConfirmationModal.jsx` | Reusable confirmation for delete/toggle actions |

### Authentication Flow

1. **Login**: `POST /api/admin/login` with username/password
   - Returns access token (15 min expiry) and refresh token (7 days expiry)
   - Tokens and user data stored in localStorage
   - Role verification for admin login
   - Automatic redirect to `/admin/dashboard` on success

2. **Token Refresh**: `POST /api/refresh` with refresh token
   - Returns new access token and rotated refresh token

3. **Protected Routes**: Include `Authorization: Bearer <token>` header
   - `AdminLayout` component checks authentication
   - Unauthenticated users redirected to `/login`
   - Already authenticated users skip login page

4. **Token Auto-Refresh**:
   - Frontend detects 401 response with "expired" message
   - Automatically calls `/api/refresh` with refresh_token
   - Updates localStorage with new tokens
   - Retries original request with new token
   - Multiple concurrent failed requests are queued and resolved after refresh

5. **Logout**: 
   - Clears localStorage (access_token, refresh_token, user)
   - Redirects to `/login`

---

## Frontend API Service Layer

**Location**: `services/api.js`

Features:
- **Auto-refresh token**: Intercepts 401 errors, automatically calls `/api/refresh`
- **Token queue**: Queues concurrent requests during token refresh to prevent multiple refresh calls
- **Automatic logout**: Clears storage and redirects to login if refresh fails
- **Standardized methods**: All API calls return consistent `{status, message, data, meta}` format

```javascript
import { userAPI } from './services/api';

// Token refresh is automatic
const result = await userAPI.list(page, limit, search, role);
if (result.status === 'success') {
    setUsers(result.data);
    setPagination(result.meta);
}
```

### API Methods Available

| Method | Usage |
|--------|-------|
| `userAPI.list(page, limit, search, role)` | GET /api/admin/users |
| `userAPI.get(id)` | GET /api/admin/users/:id |
| `userAPI.create(data)` | POST /api/admin/users |
| `userAPI.update(id, data)` | PUT /api/admin/users/:id |
| `userAPI.delete(id)` | DELETE /api/admin/users/:id |
| `userAPI.toggleActive(id, active)` | PUT /api/admin/users/:id/toggle |
| `userAPI.updatePassword(id, password)` | PUT /api/admin/users/:id/password |

---

## Frontend Sidebar Navigation

The admin sidebar contains the following menu structure:

```
📊 Dashboard
📁 Inventory (Expandable)
   ├── 🏷️ Product Category
   └── 📦 Product
   
👥 Users
⏰ Shift
🧾 Transaction
```

**Icons used (Material Icons Outlined):**
- Dashboard: `dashboard`
- Inventory: `inventory_2`
- Product Category: `category`
- Product: `shopping_bag`
- Users: `group`
- Shift: `schedule`
- Transaction: `receipt_long`
- Logout: `logout`

---

## Build and Development Commands

### Backend

```bash
# Navigate to backend
cd backend

# Download dependencies
go mod download

# Run the server with Air (hot reload)
air

# Run the server (without Air)
go run cmd/server/main.go

# Run database migrations only
go run cmd/migrate/main.go

# Build binary
go build -o server cmd/server/main.go
```

**Server runs on**: `http://localhost:8080`

### Frontend

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run linter
npm run lint
```

**Dev server runs on**: `http://localhost:5173` (or 5174 if busy)

---

## Configuration

### Backend Environment Variables (`.env`)

```bash
# Database DSN
DB_DSN=root:@tcp(127.0.0.1:3306)/pos_db?charset=utf8mb4&parseTime=True&loc=Local

# JWT Secrets (set these in production!)
ACCESS_SECRET=your-access-secret-key
REFRESH_SECRET=your-refresh-secret-key
```

**Note**: If not set, defaults are used (not secure for production):
- Access Secret: `default-access-secret-please-change`
- Refresh Secret: `default-refresh-secret-please-change`

### Frontend Configuration

- Tailwind config: `tailwind.config.js` - Contains custom colors and dark mode settings
- Vite config: `vite.config.js` - Standard React plugin configuration

---

## Database

### Connection
- **Driver**: MySQL
- **Default Database**: `pos_db` (configurable via DB_DSN)
- **ORM**: GORM with auto-migration

### User Model

```go
type User struct {
    ID        uint           `gorm:"primaryKey"`
    Username  string         `gorm:"uniqueIndex;not null;size:255"`
    Name      string
    Role      string         `gorm:"type:enum('admin','kasir');default:'kasir'"`
    Password  string         `gorm:"not null"`
    CreatedAt time.Time
    UpdatedAt time.Time
    DeletedAt gorm.DeletedAt `gorm:"index"`
}
```

### Default Users (Seeded on first run)

| Username | Password | Role | Name |
|----------|----------|------|------|
| admin | password | admin | Administrator |
| kasir | password | kasir | Cashier One |

---

## Code Style Guidelines

### Go (Backend)

- Follow standard Go formatting (`gofmt`)
- Package structure: `internal/` for private code
- Interface naming: Service and Repository interfaces (e.g., `AuthService`, `UserRepository`)
- Error handling: Wrap errors with context using `fmt.Errorf("...: %w", err)`
- Dependency injection: Constructor functions like `NewAuthHandler()`, `NewAuthService()`

### React/JavaScript (Frontend)

- ESLint configuration in `eslint.config.js`
- React Hooks rules enforced
- Unused vars pattern: `varsIgnorePattern: '^[A-Z_]'`
- JSX files use `.jsx` extension
- Component naming: PascalCase (e.g., `Login`, `Alert`)

---

## Testing Instructions

### Manual Testing

1. **Start MySQL** server locally
2. **Run migrations**: `cd backend && go run cmd/migrate/main.go`
3. **Start backend**: `cd backend && go run cmd/server/main.go`
4. **Start frontend**: `cd frontend && npm run dev`
5. **Test login** at `http://localhost:5173` with default credentials

### API Testing (cURL examples)

```bash
# Health check
curl http://localhost:8080/api/health

# Admin login
curl -X POST http://localhost:8080/api/admin/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"password"}'

# Access protected endpoint
curl http://localhost:8080/api/admin/dashboard \
  -H "Authorization: Bearer <access_token>"

# Refresh token
curl -X POST http://localhost:8080/api/refresh \
  -H "Content-Type: application/json" \
  -d '{"refresh_token":"<refresh_token>"}'
```

---

## Security Considerations

### Current Implementation

- ✅ Passwords hashed with bcrypt
- ✅ JWT-based authentication with separate access/refresh tokens
- ✅ CORS configured for frontend origins
- ✅ Role-based access control
- ✅ SQL injection protection via GORM parameterization

### Production Hardening Required

- ⚠️ Change default JWT secrets via environment variables
- ⚠️ Use HTTPS in production
- ⚠️ Implement rate limiting for login endpoints
- ⚠️ Add token blacklisting for logout functionality
- ⚠️ Use secure httpOnly cookies instead of localStorage for tokens (currently frontend logs only)
- ⚠️ Add input validation middleware
- ⚠️ Implement audit logging

---

## Deployment Notes

### Backend Deployment

1. Build binary: `go build -o server cmd/server/main.go`
2. Set environment variables
3. Run migrations before starting server
4. Expose port 8080 (or configure via `PORT` env var)

### Frontend Deployment

1. Build: `npm run build`
2. Output in `dist/` folder
3. Serve static files from any web server
4. Configure API base URL for production

---

## Common Issues

### Database Connection
- Ensure MySQL is running on the configured port
- Check `DB_DSN` in `.env` file
- Default port in code: 3306, but `.env` may use 3305

### CORS Errors
- Backend CORS allows `localhost:5173` and `localhost:5174`
- Ensure frontend dev server runs on allowed origins

### JWT Issues
- Token expiry: Access tokens expire in 15 minutes
- If `ACCESS_SECRET` not set, uses insecure default

---

## Language Notes

All code comments and documentation in this project are written in **English**. The application serves a bilingual context (the word "kasir" is Indonesian for "cashier").

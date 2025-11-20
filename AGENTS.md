# AGENTS.md - AI Agent Development Log

## Project Overview
**OCPP-MAP** is a comprehensive EV (Electric Vehicle) charging management system implementing the Open Charge Point Protocol (OCPP). The project consists of multiple microservices and a modern web frontend for managing charging stations, users, and transactions.

## Architecture

### Core Services

#### 1. OCPP Server (`ocpp-server/`)
- **Purpose**: WebSocket-based OCPP 1.6 protocol server
- **Technology**: Go with Gorilla WebSocket
- **Port**: 9000
- **Key Features**:
  - WebSocket connection management for charging stations
  - OCPP 1.6 message handling (CALL, CALLRESULT, CALLERROR)
  - Real-time charger status tracking
  - Remote command execution (start/stop transactions)
  - RESTful API for charger management
  - PostgreSQL integration for status persistence

**Supported OCPP Operations**:
- `BootNotification` - Charger registration and initialization
- `Heartbeat` - Keep-alive mechanism
- `StatusNotification` - Charger/connector status updates
- `Authorize` - User authorization
- `StartTransaction` / `StopTransaction` - Transaction lifecycle
- `MeterValues` - Energy consumption reporting
- `RemoteStartTransaction` / `RemoteStopTransaction` - Remote control

#### 2. User Service (`user_service/`)
- **Purpose**: User authentication and management
- **Technology**: Go with Gin framework
- **Port**: 8080
- **Key Features**:
  - JWT-based authentication
  - User CRUD operations
  - Role-based access control (admin/user)
  - Password management
  - User status tracking (active/inactive)
  - Last login tracking
  - PostgreSQL database with GORM

**API Endpoints**:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User authentication
- `GET /api/users` - List all users
- `GET /api/users/:id` - Get user details
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `PUT /api/users/:id/password` - Change password

#### 3. Charge Point Service (`cp_service/`)
- **Purpose**: Charging point/station management
- **Technology**: Go with Gin framework
- **Port**: 8081
- **Key Features**:
  - Charge point CRUD operations
  - Station metadata management
  - Location and configuration tracking
  - JWT authentication middleware
  - PostgreSQL database integration

#### 4. Charger Simulator (`charger-simulator-master/`)
- **Purpose**: OCPP-compliant charger simulator for testing
- **Technology**: TypeScript/Node.js
- **Supported Protocols**: OCPP/J 1.6, OCPP/SOAP 1.5
- **Features**:
  - CLI-based simulator
  - Interactive status updates (Available, Preparing, Charging, Finishing)
  - Configurable charger ID, connector ID, and ID tags
  - Basic authentication support
  - Can be used as library or standalone CLI

**Simulated Operations**:
- `RemoteStartTransaction` - Simulates transaction start
- `RemoteStopTransaction` - Simulates transaction stop
- `GetConfiguration` / `ChangeConfiguration` - Configuration management
- `ChangeAvailability` - Availability control
- `ClearCache`, `ReserveNow`, `CancelReservation`, `Reset` - Additional operations

### Frontend (`ocpp-front/`)
- **Technology**: React with Tailwind CSS
- **Build Tool**: Create React App
- **Key Libraries**:
  - React Router for navigation
  - Recharts for data visualization
  - Lucide React for icons
  - Axios for API communication

**Main Components**:

1. **Dashboard** (`Dashboard.js`, `DashboardLayout.js`)
   - Comprehensive analytics dashboard
   - Real-time KPIs (users, revenue, utilization, satisfaction)
   - Multiple chart types (line, area, bar, pie)
   - User growth trends
   - Revenue tracking
   - Charger utilization metrics
   - Feedback analytics

2. **User Management** (`UserManagementModern.js`)
   - User listing and search
   - Role-based filtering
   - CRUD operations
   - Status management
   - Password reset

3. **Charger Management** (`ChargerManagement.js`, `ChargerMap.js`)
   - Charging station overview
   - Real-time status monitoring
   - Location mapping
   - Configuration management

4. **Charger Controller** (`ChargerController.js`)
   - Remote charger control interface
   - Start/stop transaction commands
   - Real-time status display

5. **Transaction Management** (`TransactionManagement.js`)
   - Transaction history
   - Energy consumption tracking
   - Cost calculation
   - Session analytics

6. **Feedback System** (`FeedbackPage.js`)
   - User feedback collection
   - Rating system
   - Issue tracking
   - Customer satisfaction metrics

7. **Settings** (`AppRoutes.js` - SettingsComponent)
   - System configuration
   - Notification preferences
   - Security settings
   - Theme customization
   - Charger defaults
   - Data management

**Authentication Flow**:
- JWT token-based authentication
- Protected routes with `ProtectedRoute` component
- Token stored in localStorage
- Automatic token validation

## Database Schema

### Users Table
- `id` - Primary key
- `username` - Unique username
- `email` - User email
- `password` - Hashed password
- `role` - User role (admin/user)
- `status` - Account status (active/inactive)
- `last_login` - Last login timestamp
- `created_at`, `updated_at` - Timestamps

### Charge Points Table
- `id` - Primary key
- `charger_id` - Unique charger identifier
- `name` - Charger name
- `location` - Physical location
- `status` - Current status (Available, Charging, etc.)
- `capacity` - Power capacity
- `created_at`, `updated_at` - Timestamps

### Transactions (Implied)
- Transaction history and metrics
- Energy consumption data
- Session timing
- Cost calculation

## Development Setup

### Prerequisites
- Go 1.19+
- Node.js 14+
- PostgreSQL
- Docker (for containerized deployment)

### Backend Services
```bash
# User Service
cd user_service
go mod download
go run main.go

# CP Service
cd cp_service
go mod download
go run main.go

# OCPP Server
cd ocpp-server
go mod download
go run main.go
```

### Frontend
```bash
cd ocpp-front
npm install
npm start
```

### Charger Simulator
```bash
cd charger-simulator-master
yarn install
yarn start <OCPP_SERVER_URL>
```

## Environment Configuration

### User Service (`.env`)
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=user_db
JWT_SECRET=your_jwt_secret
SERVER_PORT=8080
```

### CP Service (`.env`)
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=cp_db
JWT_SECRET=your_jwt_secret
SERVER_PORT=8081
```

### OCPP Server (`.env`)
```
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=your_password
DB_NAME=ocpp_db
SERVER_PORT=9000
```

## Docker Deployment

Each service includes a `docker-compose.yml` for containerized deployment:
- PostgreSQL database containers
- Service-specific configurations
- Network isolation
- Volume persistence

## Key Features Implemented

### Version 0.0.1 (Initial Release - September 15, 2025)
**Commit**: `7ab317f` by omar

#### Backend Infrastructure
✅ OCPP 1.6 WebSocket server with full protocol support  
✅ User authentication and authorization service  
✅ Charge point management service  
✅ JWT-based security across all services  
✅ PostgreSQL database integration  
✅ RESTful APIs for all services  
✅ CORS-enabled endpoints  
✅ Middleware for authentication and logging  

#### Frontend Application
✅ Modern React-based dashboard  
✅ Comprehensive analytics and KPIs  
✅ Interactive charts (Recharts integration)  
✅ User management interface  
✅ Charger monitoring and control  
✅ Transaction management  
✅ Feedback system  
✅ Settings and configuration panel  
✅ Responsive design with Tailwind CSS  
✅ Protected routes and authentication flow  

#### Testing Tools
✅ OCPP 1.6/1.5 charger simulator  
✅ CLI-based testing interface  
✅ Configurable simulation parameters  

#### Database Features
✅ User status tracking  
✅ Last login timestamps  
✅ Charger status persistence  
✅ Transaction history  

## Technical Decisions

### Protocol Choice
- **OCPP 1.6 (JSON)** chosen for primary implementation
- WebSocket for real-time communication
- Backward compatibility with OCPP 1.5 SOAP (simulator)

### Microservices Architecture
- Separation of concerns (auth, chargers, OCPP protocol)
- Independent scaling capability
- Service-specific databases
- JWT for inter-service authentication

### Frontend Stack
- React for component-based UI
- Tailwind CSS for rapid styling
- Recharts for data visualization
- Modular component structure

### Database
- PostgreSQL for all services
- GORM for Go ORM
- Separate databases per service (microservices pattern)

## API Integration

### Frontend → Backend Communication
```javascript
// API base URLs
User Service:    http://localhost:8080/api
CP Service:      http://localhost:8081/api
OCPP Server:     http://localhost:9000/api
```

### Authentication Flow
1. User logs in via `/api/auth/login`
2. JWT token returned and stored in localStorage
3. Token included in Authorization header for all requests
4. Token validated by middleware on each request

### WebSocket Connection (OCPP)
```
ws://localhost:9000/{charger_id}
```
- Charger connects with unique ID in URL path
- Subprotocol: `ocpp1.6`
- Bidirectional OCPP message exchange

## Monitoring & Logging

### Server-Side Logging
- HTTP request logging (method, path, status code)
- OCPP message logging (send/receive)
- Database operation logging
- Error tracking

### Frontend Analytics
- User activity tracking
- Session metrics
- Performance monitoring (implied)
- Error boundaries (to be implemented)

## Security Features

### Authentication
- JWT tokens with expiration
- Password hashing (bcrypt)
- Role-based access control (RBAC)
- Session timeout configuration

### API Security
- CORS configuration
- Request body size limits
- Authentication middleware
- Input validation

### Database Security
- Parameterized queries (GORM)
- Connection pooling
- Environment-based credentials

## Future Enhancements (Not Yet Implemented)

### Protocol Extensions
- OCPP 2.0.1 support
- Smart charging profiles
- ISO 15118 plug & charge

### Features
- Real-time notifications (WebSocket push)
- Advanced analytics and reporting
- Mobile app
- Multi-tenancy support
- Payment gateway integration
- Energy management system integration
- Load balancing for chargers
- Reservation system
- Maintenance scheduling

### DevOps
- CI/CD pipeline
- Automated testing
- Kubernetes deployment
- Monitoring and alerting (Prometheus/Grafana)
- API documentation (Swagger)

## Known Limitations

1. Single OCPP server instance (no clustering)
2. Mock data in some dashboard components
3. Limited error recovery mechanisms
4. Basic authorization logic (not production-ready)
5. No transaction conflict resolution
6. Manual database migrations
7. No comprehensive test coverage

## Development Guidelines

### Code Style
- Go: Standard Go formatting (`gofmt`)
- JavaScript/TypeScript: Prettier configuration provided
- Component naming: PascalCase for React components
- API naming: RESTful conventions

### Git Workflow
- Main branch: production-ready code
- Feature branches for new development
- Meaningful commit messages
- Co-authorship attribution

### Testing
- Use charger simulator for OCPP testing
- Manual API testing (Postman/Curl)
- Frontend component testing (Jest/React Testing Library setup available)

## Changelog

### [0.0.1] - 2025-09-15
#### Added
- Initial project structure
- OCPP server with WebSocket support
- User authentication service
- Charge point management service
- React frontend with dashboard
- Charger simulator for testing
- Docker deployment configurations
- Database migrations for user status tracking
- JWT authentication across all services
- Comprehensive dashboard with analytics
- User, charger, and transaction management interfaces
- Feedback collection system
- System settings and configuration

---

**Project Repository**: ocpp-map  
**Primary Developer**: omar-jawedi (omar.jawedi@esprit.tn)  
**License**: See individual service LICENSE files  
**Last Updated**: 2025-11-20

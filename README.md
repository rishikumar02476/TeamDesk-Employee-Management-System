<div align="center">

<img src="./frontend/public/teamdesk.svg" width="95" alt="TeamDesk Logo" />

# TeamDesk

### Employee Management System

A full-stack HR management platform for managing employees, departments, attendance, leave requests, payroll and workforce reports.

![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=for-the-badge&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=for-the-badge&logo=vite&logoColor=white)

**Developed by Rishi Kumar**

</div>

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [User Roles and Permissions](#user-roles-and-permissions)
- [Application Screens](#application-screens)
- [Project Structure](#project-structure)
- [Database Design](#database-design)
- [Installation](#installation)
- [Environment Configuration](#environment-configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Security](#security)
- [Performance Optimization](#performance-optimization)
- [Testing](#testing)
- [Future Enhancements](#future-enhancements)
- [Developer](#developer)

---

## Project Overview

TeamDesk is a full-stack Employee Management System built using the MERN stack.

The application provides a centralized workspace where administrators and HR managers can maintain employee records, manage departments, monitor attendance, process leave requests and manage payroll.

Employees have access to a dedicated self-service dashboard where they can manage their attendance, review leave balances, submit leave requests and download available payslips.

The platform was developed as part of a Full Stack Development training assignment.

### Project Objectives

- Centralize employee information.
- Reduce manual HR administration.
- Maintain consistent attendance and leave records.
- Provide role-based access to application features.
- Simplify payroll management and reporting.
- Provide employees with access to their own information.
- Support desktop and mobile workflows.

---

## Key Features

### Authentication and Account Management

- Email and password authentication
- JWT-based authentication
- HTTP-only session cookies
- Account activation through email verification
- OTP-based password recovery
- Session restoration
- Remember Me functionality
- Role-based route protection
- Account settings
- Password management
- Logout functionality

### Management Dashboard

- Total employee count
- Daily attendance overview
- Absent employee count
- Employees on leave
- Department distribution
- Interactive attendance charts
- Recent employee records
- Recent activities
- Quick access to employee management
- Data refresh functionality

### Employee Dashboard

- Personalized greeting
- Employee information
- Daily check-in and check-out
- Working hours overview
- Monthly attendance summary
- Leave balance tracking
- Leave applications
- Personal payslip downloads

### Employee Management

- Create employee records
- Automatically generate employee IDs
- View employee profiles
- Update employee information
- Search and filter employees
- Employee pagination
- Soft delete employee records
- Restore deleted employees
- Duplicate email validation
- Employee status management

### Department Management

- Create departments
- Generate department IDs
- Update department details
- Manage department status
- Assign department heads
- Department color customization
- Employee count by department
- Department search and filtering
- Soft delete and restore departments
- Linked employee synchronization during department renaming

### Attendance Management

- Employee check-in
- Employee check-out
- Daily attendance tracking
- Working hours calculation
- Overtime calculation
- Monthly attendance reports
- Late arrival tracking
- Attendance history
- Leave integration

### Leave Management

- Casual leave
- Sick leave
- Earned leave
- Unpaid leave
- Leave balance calculation
- Leave approval and rejection
- Leave cancellation
- Overlapping leave validation
- Review remarks
- Self-approval prevention

### Payroll Management

- Monthly payroll calculation
- Basic salary calculation
- House Rent Allowance
- Other allowances
- Provident fund deductions
- Other deductions
- Gross and net salary calculation
- Payment status tracking
- Payment history
- Downloadable PDF payslips

Payroll calculations are intended for training and demonstration.
Production use requires validation against applicable payroll policies.

### Reports and Analytics

- Employee reports
- Department reports
- Attendance reports
- Leave reports
- Payroll reports
- Excel exports
- Dashboard analytics

### User Experience

- Light and dark themes
- Responsive layouts
- Collapsible sidebar
- Mobile navigation
- Dynamic page titles
- Loading indicators
- Toast notifications
- Form validation
- Custom 404 page
- React error boundaries
- Network status notifications

---

## Technology Stack

### Frontend

| Technology | Purpose |
|---|---|
| React.js | Component-based user interface |
| Vite | Development server and production builds |
| JavaScript | Application logic |
| Tailwind CSS | Styling and responsive layouts |
| React Router | Client-side routing |
| Axios | HTTP requests |
| React Hot Toast | User notifications |
| Lucide React | Application icons |
| Recharts | Data visualization |
| React Context API | Shared application state |
| Custom Hooks | Reusable data-fetching logic |

### Backend

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling and validation |
| JWT | Authentication |
| Node.js Crypto | Cryptographic operations |
| Nodemailer | Email delivery |
| dotenv | Environment configuration |
| CORS | Cross-origin request configuration |
| Nodemon | Development server restart |

### Development Tools

| Tool | Purpose |
|---|---|
| Visual Studio Code | Development environment |
| Git | Version control |
| GitHub | Source code management |
| Postman | API testing |
| MongoDB Atlas | Database management |
| Chrome DevTools | Frontend debugging |

---

## System Architecture

TeamDesk follows a layered client-server architecture.

```mermaid
flowchart TD
    A[Admin / HR / Employee]
    B[React Frontend]
    C[Axios Service Layer]
    D[Express REST APIs]
    E[Authentication and Authorization]
    F[Controllers and Business Logic]
    G[Mongoose Models]
    H[(MongoDB Atlas)]
    I[Email Service]
    J[PDF and Excel Generation]

    A --> B
    B --> C
    C --> D
    D --> E
    E --> F
    F --> G
    G --> H
    F --> I
    F --> J
```

### Request Lifecycle

1. A user performs an action in the React application.
2. The frontend service sends an HTTP request through Axios.
3. Express routes the request to the appropriate endpoint.
4. Authentication middleware verifies the user session.
5. Authorization middleware checks the user's permissions.
6. The controller validates input and executes business logic.
7. Mongoose performs the required database operation.
8. The backend returns a JSON response or downloadable file.
9. React updates the user interface.

---

## User Roles and Permissions

The application implements Role-Based Access Control (RBAC).

| Feature | Admin | HR | Employee |
|---|:---:|:---:|:---:|
| Management Dashboard | ✅ | ✅ | — |
| Personal Dashboard | — | — | ✅ |
| Employee Directory | ✅ | ✅ | — |
| Add Employee | ✅ | ✅ | — |
| Update Employee | ✅ | ✅ | — |
| Delete Employee | ✅ | — | — |
| Restore Employee | ✅ | — | — |
| Manage Departments | ✅ | ✅ | — |
| Delete Departments | ✅ | — | — |
| View Organization Attendance | ✅ | ✅ | — |
| Personal Attendance | — | — | ✅ |
| Apply for Leave | ✅ | ✅ | ✅ |
| Review Leave Requests | ✅ | ✅ | — |
| Manage Payroll | ✅ | — | — |
| Personal Payslips | — | — | ✅ |
| Management Reports | ✅ | ✅ | — |
| Account Settings | ✅ | ✅ | ✅ |
| Light and Dark Mode | ✅ | ✅ | ✅ |

Permissions are enforced through frontend route protection and backend authorization middleware. Sensitive operations require server-side authorization.

---

## Application Screens

| Screen | Description |
|---|---|
| Login | Account authentication |
| Account Activation | Email verification and password setup |
| Forgot Password | OTP-based password recovery |
| Admin Dashboard | Organization-wide workforce overview |
| Employee Dashboard | Personal employee workspace |
| Employees | Employee directory and management |
| Employee Profile | Individual professional information |
| Departments | Department administration |
| Attendance | Attendance records and working hours |
| Leave Management | Leave applications and approvals |
| Payroll | Salary calculation and payments |
| Reports | Workforce analytics and exports |
| Settings | Account preferences and security |

<!-- Add screenshots containing sanitized demonstration data here. -->

---

## Project Structure

```text
TeamDesk-Employee-Management-System/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── employeeController.js
│   │   ├── employeeQueryController.js
│   │   ├── employeeActionController.js
│   │   ├── departmentController.js
│   │   ├── departmentActionController.js
│   │   ├── attendanceController.js
│   │   ├── attendanceReportController.js
│   │   ├── leaveController.js
│   │   ├── payrollController.js
│   │   ├── payslipController.js
│   │   ├── dashboardController.js
│   │   ├── reportController.js
│   │   ├── excelExportController.js
│   │   ├── inviteController.js
│   │   ├── passwordController.js
│   │   └── settingsController.js
│   │
│   ├── middleware/
│   │   └── authMiddleware.js
│   │
│   ├── models/
│   │   ├── User.js
│   │   ├── Employee.js
│   │   ├── Department.js
│   │   ├── Attendance.js
│   │   ├── Leave.js
│   │   ├── Payroll.js
│   │   ├── Counter.js
│   │   ├── Invite.js
│   │   └── Session.js
│   │
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── config/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   ├── index.css
│   │   ├── phone.css
│   │   └── theme.css
│   │
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## Database Design

TeamDesk uses MongoDB with Mongoose schemas.

| Collection | Responsibility |
|---|---|
| users | Authentication and account permissions |
| employees | Employee information |
| departments | Department information |
| attendances | Daily attendance records |
| leaves | Leave applications and approvals |
| payrolls | Salary and payment records |
| counters | Automatic ID generation |
| invites | Account activation invitations |
| sessions | Authentication sessions |

### Logical Database Relationships

```mermaid
erDiagram
    USER ||--o{ SESSION : maintains
    USER o|--o| EMPLOYEE : links
    DEPARTMENT ||--o{ EMPLOYEE : contains
    EMPLOYEE ||--o{ ATTENDANCE : records
    EMPLOYEE ||--o{ LEAVE : requests
    EMPLOYEE ||--o{ PAYROLL : receives
```

### Example Employee Record

```json
{
  "employeeId": "EMP001",
  "name": "Aman Kumar",
  "email": "aman@example.com",
  "department": "Engineering",
  "designation": "Full Stack Developer",
  "employmentType": "Full Time",
  "workMode": "Remote",
  "status": "Active",
  "isDeleted": false
}
```

All example records are illustrative.

---

## Installation

### Prerequisites

- Node.js and npm
- Git
- MongoDB Atlas account or a compatible MongoDB replica set
- SMTP credentials for email verification
- Access to the project repository

### 1. Clone the Repository

```bash
git clone https://github.com/rishikumar02476/TeamDesk-Employee-Management-System.git
```

```bash
cd TeamDesk-Employee-Management-System
```

### 2. Install Backend Dependencies

```bash
cd backend
npm ci
```

### 3. Install Frontend Dependencies

```bash
cd ../frontend
npm ci
```

### 4. Return to the Project Root

```bash
cd ..
```

---

## Environment Configuration

Create local environment files using the provided templates.

### Windows PowerShell

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Run these commands during initial setup when local environment files do not already exist.

### Backend Environment

Create `backend/.env` with the following configuration.

```env
PORT=5000

NODE_ENV=development

CLIENT_URL=http://localhost:5173

MONGO_URI=YOUR_MONGODB_CONNECTION_STRING

JWT_SECRET=YOUR_RANDOM_JWT_SECRET

JWT_EXPIRES_IN=1h

MAIL_USER=YOUR_EMAIL_ADDRESS

MAIL_PASS=YOUR_EMAIL_APP_PASSWORD

OTP_SECRET=YOUR_RANDOM_OTP_SECRET
```

### Frontend Environment

Create `frontend/.env`.

```env
VITE_API_URL=http://localhost:5000/api
```

### Generate Development Secrets

```bash
node -e "console.log(require('node:crypto').randomBytes(64).toString('hex'))"
```

Generate separate values for JWT and OTP secrets.

Keep credentials private and exclude local environment files from version control.

---

## Running the Application

### Start the Backend

Open the first terminal from the project root.

```bash
cd backend
npm run dev
```

Backend URL

```text
http://localhost:5000
```

### Start the Frontend

Open a second terminal from the project root.

```bash
cd frontend
npm run dev
```

Frontend URL

```text
http://localhost:5173
```

### Health Check

```http
GET http://localhost:5000/api/health
```

Example response

```json
{
  "success": true,
  "server": "Running",
  "database": "Connected",
  "environment": "development"
}
```

An authorized administrator account is required to access management functionality. Contact the project maintainer for initial account provisioning.

### Production Build

```bash
cd frontend
npm run build
```

The optimized frontend build is generated inside `frontend/dist`.

---

## API Documentation

### Base URL

```text
http://localhost:5000/api
```

The following tables document the primary API endpoints.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Authenticate user |
| GET | `/auth/me` | Retrieve current user |
| POST | `/auth/refresh` | Refresh session |
| POST | `/auth/logout` | End session |

### Employees

| Method | Endpoint | Description |
|---|---|---|
| GET | `/employees` | Fetch employees |
| POST | `/employees` | Create employee |
| GET | `/employees/:id` | Fetch employee profile |
| PATCH | `/employees/:id` | Update employee |
| DELETE | `/employees/:id` | Soft delete employee |
| GET | `/employees/deleted` | Fetch deleted employees |
| PATCH | `/employees/:id/restore` | Restore employee |
| GET | `/employees/stats` | Employee statistics |

### Departments

| Method | Endpoint | Description |
|---|---|---|
| GET | `/departments` | Fetch departments |
| POST | `/departments` | Create department |
| GET | `/departments/:id` | Fetch department |
| PATCH | `/departments/:id` | Update department |
| DELETE | `/departments/:id` | Delete department |
| GET | `/departments/deleted` | Fetch deleted departments |
| PATCH | `/departments/:id/restore` | Restore department |
| GET | `/departments/stats` | Department statistics |

### Attendance

| Method | Endpoint | Description |
|---|---|---|
| POST | `/attendance/check-in` | Record check-in |
| POST | `/attendance/check-out` | Record check-out |
| GET | `/attendance/today` | Today's attendance |
| GET | `/attendance` | Organization attendance |
| GET | `/attendance/stats` | Attendance statistics |
| GET | `/attendance/history/:employeeId` | Employee history |
| GET | `/attendance/monthly/:employeeId` | Monthly attendance |
| GET | `/attendance/late-arrivals` | Late arrivals |
| GET | `/attendance/absent` | Absent employees |

### Leave Management

| Method | Endpoint | Description |
|---|---|---|
| POST | `/leaves` | Apply for leave |
| GET | `/leaves` | Fetch leave requests |
| GET | `/leaves/balance` | Check leave balance |
| GET | `/leaves/stats` | Leave statistics |
| PATCH | `/leaves/:id/review` | Approve or reject leave |
| PATCH | `/leaves/:id/cancel` | Cancel leave request |

### Payroll

| Method | Endpoint | Description |
|---|---|---|
| GET | `/payroll/history` | Payment history |
| GET | `/payroll/:id/payslip` | Download payslip |

### Common HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 409 | Resource conflict |
| 500 | Internal server error |

---

## Security

The application includes several security controls.

- Password hashing
- JWT verification
- HTTP-only authentication cookies
- Refresh session management
- Role-based authorization
- Protected frontend routes
- Backend request validation
- Email verification
- Environment-based configuration
- Duplicate record prevention
- Soft deletion
- Restricted access to sensitive employee information
- Request origin validation for cookie-authenticated modifications

### Authentication Workflow

```mermaid
flowchart TD
    A[Enter Login Credentials] --> B[Validate Request]
    B --> C[Verify User Account]
    C --> D{Credentials Valid?}
    D -->|No| E[Return Authentication Error]
    D -->|Yes| F[Create Session]
    F --> G[Issue Authentication Cookies]
    G --> H[Fetch User Profile]
    H --> I{User Role}
    I -->|Admin or HR| J[Management Dashboard]
    I -->|Employee| K[Employee Dashboard]
```

---

## Performance Optimization

The frontend uses route-based code splitting through React.lazy and Suspense.

| Optimization | Implementation |
|---|---|
| Code Splitting | Dynamic imports |
| Lazy Loading | React.lazy |
| Loading Fallback | Suspense |
| Request Cancellation | AbortController |
| Shared Employee Directory | React Router Outlet Context |
| Reusable Data Fetching | Custom React Hooks |
| Database Query Optimization | MongoDB indexes |
| API Pagination | Paginated database queries |

### Recorded Production Build Results

| Metric | Before | After |
|---|---:|---:|
| Main JavaScript Bundle | 987.32 KB | 367.93 KB |
| Main Bundle Gzip Size | 281.52 KB | 120.33 KB |
| Build Time | 4.95 s | 3.54 s |
| Large Chunk Warning | Yes | No |

The measured main JavaScript bundle size decreased by approximately 62.7% after implementing route-based code splitting.

These measurements represent a local build comparison. Actual runtime performance depends on the device, network and application usage.

---

## Testing

### Verification Status

| Area | Status |
|---|---|
| Backend Health Endpoint | Verified locally |
| MongoDB Connectivity | Verified locally |
| Optimized Frontend Build | Verified locally |
| Authentication Workflows | Full verification pending |
| Employee CRUD | Full verification pending |
| Department CRUD | Full verification pending |
| Attendance Management | Full verification pending |
| Leave Management | Full verification pending |
| Payroll Processing | Full verification pending |
| PDF and Excel Downloads | Full verification pending |
| Mobile Responsiveness | Device testing pending |
| Role-Based Authorization | Full verification pending |

### Planned Test Coverage

- Valid and invalid login credentials
- Session expiry and restoration
- Account activation
- Password recovery
- Duplicate employee prevention
- Employee creation and modification
- Soft deletion and restoration
- Department assignment validation
- Attendance check-in and check-out
- Leave approval and rejection
- Payroll calculations
- Unauthorized access prevention
- PDF generation
- Excel report exports

Testing should use isolated demonstration accounts and synthetic employee data.

---

## Future Enhancements

- Docker containerization
- Automated CI/CD pipelines
- AWS cloud deployment
- Automated API and integration tests
- Audit logs
- Advanced workforce analytics
- Scheduled email reports
- Real-time notifications
- Multi-organization support

---

## Developer

### Rishi Kumar

**Full Stack Developer**

- React.js
- Node.js
- Express.js
- MongoDB
- REST API Development
- JavaScript
- Git and GitHub

[GitHub Profile](https://github.com/rishikumar02476)

---

<div align="center">

**TeamDesk — Employee Management System**

Developed as part of a Full Stack Development training assignment.

</div>
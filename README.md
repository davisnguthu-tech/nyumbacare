# NyumbaCare – Affordable Housing Estate Management System

![NyumbaCare](https://img.shields.io/badge/Project-NyumbaCare-blue)
![React](https://img.shields.io/badge/Frontend-React-blue)
![NestJS](https://img.shields.io/badge/Backend-NestJS-red)
![PostgreSQL](https://img.shields.io/badge/Database-PostgreSQL-blue)
![Status](https://img.shields.io/badge/Status-Deployed-success)

## 1. Project Overview

NyumbaCare is a web-based Affordable Housing Estate Management System developed to improve the management of residential estates through a centralised digital platform.

The project is inspired by the Mukuru Affordable Housing Estate in Nairobi, Kenya. It demonstrates how technology can support efficient estate administration, resident management, maintenance coordination, facility bookings and environmental sustainability reporting.

The system uses a fictional demonstration estate called **Mwangaza Court**, located in Embakasi, Nairobi, Kenya. The estate and its demonstration records are fictional and are used solely for project demonstration purposes.

NyumbaCare aims to improve communication between residents and estate management, streamline daily administrative operations and support better service delivery within affordable residential communities.

## 2. Problem Statement

Residential estate management involves several activities, including maintaining resident records, allocating housing units, managing maintenance requests, coordinating shared facilities and communicating important information.

When these activities are handled manually or through disconnected systems, estate managers may experience difficulties with record keeping, communication, tracking maintenance progress and monitoring estate operations.

NyumbaCare addresses these challenges by providing a centralised platform where residents, estate managers, technicians and administrators can perform their respective activities.

## 3. Project Objectives

The main objectives of NyumbaCare are to:

- Provide centralised management of residential buildings and housing units.
- Maintain resident, ownership and tenancy records.
- Allow residents to submit and track maintenance requests.
- Enable estate managers to assign maintenance tasks to technicians.
- Support communal facility booking and approval.
- Improve communication through estate announcements.
- Allow residents to submit environmental reports.
- Support sustainability monitoring and reporting.
- Provide dashboard information to support estate management decisions.

## 4. Sustainable Development Goals (SDGs)

NyumbaCare supports the following United Nations Sustainable Development Goals:

### SDG 11 – Sustainable Cities and Communities

Promotes better management of residential communities and supports the development of inclusive, safe and sustainable human settlements.

### SDG 6 – Clean Water and Sanitation

Supports environmental reporting and water consumption monitoring within residential estates.

### SDG 12 – Responsible Consumption and Production

Encourages responsible resource use through sustainability reporting and environmental monitoring.

## 5. Project Documentation

The NyumbaCare Product Requirements Document (PRD) describes the project's vision, objectives, target users, functional requirements, non-functional requirements, business rules, system architecture, workflows and acceptance criteria.

**Project Requirements Document:**

[View NyumbaCare Product Requirements Document (PDF)](docs/NyumbaCare_Product_Requirements_Document.pdf)

## 6. Key Features

### Authentication and User Management

- Secure user authentication.
- Password hashing.
- JWT-based authentication.
- Role-based access control.
- Protected application routes.

### Estate and Building Management

- Centralised estate information.
- Management of residential blocks.
- Housing unit records.
- Unit occupancy information.
- Occupancy status tracking.

### Resident Management

- Resident registration and records.
- Resident information management.
- Ownership and tenancy records.
- Unit-resident assignments.

### Maintenance Management

- Residents can submit maintenance requests.
- Estate managers can review and assign requests.
- Technicians can manage assigned work orders.
- Maintenance progress can be tracked.
- Completed work orders retain completion details.

### Facility Booking

- Residents can request communal facility bookings.
- Estate managers can approve or reject requests.
- Booking status tracking.
- Prevention of conflicting bookings.
- Cancellation of existing bookings.

### Announcements

- Estate managers can create announcements.
- Residents can access published estate notices.
- Announcements can be edited, published, unpublished or deleted by authorised users.
- Supports communication of important estate information.

### Environmental Reporting

- Residents can submit environmental reports.
- Estate managers can review reported issues.
- Reports can be tracked through resolution stages.
- Management actions can be recorded.

### Sustainability Reporting

- Estate managers can submit sustainability reports.
- Supports recording of resource consumption.
- Provides a basis for monitoring environmental performance.

### Dashboard

- Estate overview.
- Total buildings.
- Total housing units.
- Occupied and vacant units.
- Resident statistics.
- Maintenance information.

## 7. User Roles

The application implements role-based access control with four main roles:

| Role           | Responsibilities                                                        |
| -------------- | ----------------------------------------------------------------------- |
| ADMIN          | System administration and management                                    |
| ESTATE_MANAGER | Estate operations, residents, bookings, announcements and reports       |
| RESIDENT       | Access to resident services, maintenance requests, bookings and reports |
| TECHNICIAN     | Management and completion of assigned maintenance work orders           |

Access to application features is controlled according to the authenticated user's role.

## 8. Demonstration Estate

NyumbaCare uses a fictional residential estate called **Mwangaza Court**.

| Estate Detail           | Description                    |
| ----------------------- | ------------------------------ |
| Estate Name             | Mwangaza Court                 |
| Location                | Embakasi, Nairobi, Kenya       |
| Property Type           | Residential affordable housing |
| Number of Blocks        | 3                              |
| Number of Units         | 12                             |
| Demonstration Residents | 9                              |

The estate contains three residential blocks:

- Block A – Kifaru
- Block B – Twiga
- Block C – Simba

The demonstration records are fictional and do not represent actual residents or property ownership information.

## 9. Technology Stack

### Frontend

- React
- JavaScript (JSX)
- Vite
- Tailwind CSS
- Axios
- React Router DOM

### Backend

- NestJS
- TypeScript
- Node.js
- Prisma ORM
- Passport.js
- JWT Authentication
- bcryptjs

### Database

- PostgreSQL
- Neon PostgreSQL

### Development and Deployment Tools

- Visual Studio Code / Antigravity IDE
- Git and GitHub
- Postman
- Vercel
- Render
- Neon

## 10. System Architecture

NyumbaCare follows a client-server architecture.

The React frontend communicates with the NestJS backend through REST API endpoints. The backend handles authentication, business logic, validation and database operations through Prisma ORM.

PostgreSQL provides persistent data storage.

**Application flow:**

```text
User
 |
 v
React Frontend
 |
 v
REST API (NestJS)
 |
 v
Prisma ORM
 |
 v
PostgreSQL Database
```

### Architecture Components

| Component      | Responsibility                                   |
| -------------- | ------------------------------------------------ |
| React Frontend | User interface and application interactions      |
| NestJS Backend | API endpoints, authentication and business logic |
| Prisma ORM     | Database access and data management              |
| PostgreSQL     | Persistent relational data storage               |
| Vercel         | Frontend hosting                                 |
| Render         | Backend hosting                                  |
| Neon           | Managed PostgreSQL database hosting              |

## 11. Project Structure

The project is organised into separate frontend and backend applications.

```text
nyumbacare/
|
|-- api/
|   |-- prisma/
|   |-- src/
|   |   |-- auth/
|   |   |-- buildings/
|   |   |-- units/
|   |   |-- residents/
|   |   |-- ownerships/
|   |   |-- assignments/
|   |   |-- maintenance/
|   |   |-- work-orders/
|   |   |-- bookings/
|   |   |-- announcements/
|   |   |-- environmental-reports/
|   |   |-- sustainability-reports/
|   |   |-- dashboard/
|   |   |-- prisma/
|   |   |-- app.module.ts
|   |   |-- main.ts
|   |-- test/
|   |-- package.json
|
|-- client/
|   |-- src/
|   |-- public/
|   |-- package.json
|
|-- docs/
|   |-- screenshots/
|   |   |-- login.png
|   |   |-- dashboard.png
|   |   |-- buildings-units.png
|   |   |-- residents.png
|   |   |-- maintenance.png
|   |   |-- bookings.png
|   |
|   |-- NyumbaCare_Product_Requirements_Document.pdf
|
|-- README.md
|-- DEPLOYMENT.md
|-- .gitignore
```

**Note:** Local environment files containing database connection strings and secret keys are excluded from the repository.

## 12. Live Application and Repository

NyumbaCare is deployed and publicly accessible.

| Component         | Platform | URL                                            |
| ----------------- | -------- | ---------------------------------------------- |
| Frontend          | Vercel   | https://nyumbacare.vercel.app                  |
| Backend API       | Render   | https://nyumbacare-api.onrender.com            |
| API Documentation | Swagger  | https://nyumbacare-api.onrender.com/api/docs/  |
| Source Code       | GitHub   | https://github.com/davisnguthu-tech/nyumbacare |

The frontend communicates with the deployed backend API.

The backend uses a Neon PostgreSQL database.

The backend API provides REST endpoints consumed by the frontend. Interactive API documentation is available through Swagger UI, allowing users to explore endpoints and test API requests.

## 13. Project Demonstration Video

A demonstration video presents NyumbaCare's main features, user roles, application workflows and technology implementation.

**Watch the NyumbaCare Project Demonstration:**

[View NyumbaCare Demonstration Video on Google Drive](https://drive.google.com/file/d/1hPjrbZ6Nm1rOlKFxVFVJD9DZbVA3oRLg/view?usp=drive_link)

The video demonstrates the application and its key functionality, including estate management, maintenance workflows, facility bookings, announcements and sustainability reporting.

## 14. Screenshots

The following screenshots demonstrate the main application interfaces.

### Login Page

![NyumbaCare Login](docs/screenshots/login.png)

### Dashboard

![NyumbaCare Dashboard](docs/screenshots/dashboard.png)

### Buildings and Housing Units

![NyumbaCare Buildings and Units](docs/screenshots/buildings-units.png)

### Residents

![NyumbaCare Residents](docs/screenshots/residents.png)

### Maintenance Management

![NyumbaCare Maintenance](docs/screenshots/maintenance.png)

### Facility Bookings

![NyumbaCare Bookings](docs/screenshots/bookings.png)

## 15. Local Installation and Setup

Follow the instructions below to run NyumbaCare locally.

### Prerequisites

Ensure that you have the following installed:

- Node.js
- npm
- Git
- A PostgreSQL database

### Step 1: Clone the Repository

```bash
git clone https://github.com/davisnguthu-tech/nyumbacare.git
cd nyumbacare
```

### Step 2: Set Up the Backend

Navigate to the API directory and install dependencies:

```bash
cd api
npm install
```

Create an `.env` file inside the `api` directory and add the following environment variables:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secure_jwt_secret"
FRONTEND_URL="http://localhost:5173"
```

Replace the placeholder values with your own PostgreSQL connection string and a strong, secure JWT secret.

**Important:** Never commit `.env` files or expose database credentials and secret keys on GitHub.

### Step 3: Set Up the Database

Run the database migrations:

```bash
npx prisma migrate deploy
```

If setting up a fresh demonstration database and the seed configuration is available, run:

```bash
npx prisma db seed
```

Generate the Prisma Client:

```bash
npx prisma generate
```

### Step 4: Start the Backend

```bash
npm run start:dev
```

The backend will run locally at:

```text
http://localhost:3000
```

Keep this terminal running.

### Step 5: Set Up the Frontend

Open a new terminal and navigate to the client directory:

```bash
cd client
npm install
```

Create an `.env` file inside the `client` directory:

```env
VITE_API_URL="http://localhost:3000"
```

### Step 6: Start the Frontend

```bash
npm run dev
```

The frontend will run locally at:

```text
http://localhost:5173
```

Open the URL in your browser to access NyumbaCare.

## 16. Testing and Quality Assurance

Testing was conducted to verify application functionality, backend business logic, access control, data integrity and overall application reliability.

The backend includes unit tests and end-to-end (E2E) tests covering important application modules and business workflows.

### 16.1 Unit and End-to-End Testing

The testing process covers:

- Authentication and JWT validation.
- Role-based access control and permissions.
- Resident management.
- Building and residential unit management.
- Property ownership and occupancy assignments.
- Maintenance request workflows.
- Technician work order assignment and completion.
- Facility booking validation and conflict prevention.
- Announcement management.
- Environmental reporting.
- Sustainability reporting.
- Dashboard statistics and service logic.

### 16.2 Running the Tests

From the `api` directory, run:

**Backend Test Suite**

```bash
npm test
```

**End-to-End Tests**

```bash
npm run test:e2e
```

**TypeScript Compilation**

```bash
npx tsc --noEmit
```

**Backend Production Build**

```bash
npm run build
```

**Frontend Production Build**

From the `client` directory:

```bash
npm run build
```

### 16.3 Latest Automated Test Results

The latest verified backend automated test execution produced the following results:

| Test Metric        | Result |
| ------------------ | -----: |
| Test Suites Passed |     32 |
| Total Test Suites  |     32 |
| Tests Passed       |    225 |
| Total Tests        |    225 |
| Failed Tests       |      0 |
| Snapshots          |      0 |

**Test Outcome: SUCCESSFUL**

All 225 backend automated tests passed across 32 test suites, with zero failures.

Additional verification:

- TypeScript compilation completed without errors.
- Backend production build completed successfully.
- Frontend production build completed successfully.
- Live application login and dashboard functionality were verified.
- Swagger API documentation was configured and deployed.
- Protected API endpoints support JWT bearer authentication.

These results demonstrate that the implemented backend functionality and tested business workflows were operating as expected at the time of verification.

### 16.4 API Documentation

NyumbaCare provides interactive API documentation through Swagger UI.

**Swagger Documentation:**

https://nyumbacare-api.onrender.com/api/docs/

**OpenAPI Specification:**

https://nyumbacare-api.onrender.com/api/docs-json

The documentation describes the available API endpoints, request schemas and authentication requirements.

Protected endpoints use JWT bearer authentication. Users can select the **Authorize** button in Swagger UI and provide a valid access token to test protected endpoints.

## 17. Security Considerations

The application incorporates several security measures:

- JWT-based authentication.
- Password hashing using bcryptjs.
- Role-based access control.
- Protected frontend routes.
- Backend request validation.
- Environment variables for sensitive configuration.
- Prevention of unauthorised access to restricted operations.

Sensitive credentials and environment files should never be committed to the public repository.

## 18. Future Improvements

Potential future enhancements include:

- Online service charge and rent payment integration.
- Automated SMS and email notifications.
- Resident self-service profile management.
- Advanced reporting and analytics.
- Mobile application support.
- Integration with utility monitoring systems.
- More detailed financial and estate management reports.
- Multi-estate management capabilities.
- Predictive maintenance analytics.

## 19. Project Impact

NyumbaCare demonstrates how digital technology can improve the management of affordable residential housing estates.

By bringing estate operations into one platform, the system aims to improve administrative efficiency, enhance resident communication, support timely maintenance and encourage environmental accountability.

The project also demonstrates the practical application of full-stack web development technologies to a real-world housing management challenge in the Kenyan context.

Through its focus on housing administration, resident services and sustainability, NyumbaCare contributes to the broader objectives of creating more efficient and sustainable residential communities.

## 20. Author

**Davis Munene Nguthu**

GitHub: [@davisnguthu-tech](https://github.com/davisnguthu-tech)

Project Repository: [NyumbaCare on GitHub](https://github.com/davisnguthu-tech/nyumbacare)

---

**NyumbaCare – Better Estate Management Through Technology.**

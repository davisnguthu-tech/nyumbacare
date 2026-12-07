NyumbaCare – Affordable Housing Estate Management System

A digital estate management platform supporting affordable, organised and sustainable residential communities.

Live Application | Backend API | GitHub Repository

1. Project Overview

NyumbaCare is an Affordable Housing Estate Management System inspired by the Mukuru Affordable Housing Estate in Nairobi, Kenya.

The application provides a centralised platform for managing residential estates, housing units, residents, maintenance requests, work orders, shared facilities, announcements and sustainability reporting.

It supports both homeowners and tenants, while providing estate managers and technicians with tools to coordinate daily estate operations.

The project uses Mwangaza Court, a fictional residential estate in Embakasi, Nairobi, as its demonstration environment. It is an independent academic project and is not affiliated with the Mukuru Affordable Housing Estate.

2. Project Objectives

Digitise residential estate management processes.

Maintain organised resident, ownership and housing unit records.

Simplify maintenance reporting and tracking.

Coordinate maintenance work orders and technician assignments.

Manage shared facility bookings.

Improve communication between residents and estate management.

Monitor environmental concerns and sustainability indicators.

Support efficient and transparent estate administration.

3. Sustainable Development Goals

NyumbaCare primarily supports:

SDG 11 – Sustainable Cities and Communities: Promoting better-managed, inclusive and sustainable residential communities.

SDG 6 – Clean Water and Sanitation: Supporting water-related monitoring and reporting.

SDG 12 – Responsible Consumption and Production: Encouraging responsible resource management and sustainability reporting.

4. Main Features and Modules

Module

Description

Authentication

Secure login and role-based access

Dashboard

Estate statistics and operational overview

Buildings

Management of residential blocks

Housing Units

Unit records, occupancy and status

Residents

Resident registration and management

Ownerships

Registered property ownership records

Assignments

Resident-to-unit occupancy assignments

Maintenance

Submission and tracking of maintenance requests

Work Orders

Assignment and completion of maintenance tasks

Facilities

Shared estate facility information

Bookings

Communal facility booking and approval

Announcements

Estate notices and communication

Environmental Reports

Reporting and tracking environmental concerns

Sustainability Reports

Monitoring estate sustainability indicators

User Roles

RESIDENT: Accesses resident services, maintenance reporting, bookings and announcements.

ESTATE_MANAGER: Oversees estate operations, resident records, reports and approvals.

TECHNICIAN: Handles assigned maintenance work orders.

ADMIN: Has administrative access to the system.

5. Technology Stack

Frontend

React

Vite

Tailwind CSS

Axios

React Router

Backend

NestJS

TypeScript

Prisma ORM

Passport

JWT Authentication

bcryptjs

Database

PostgreSQL

Neon

Development and Testing

Git and GitHub

Postman

Jest

Supertest

TypeScript

Deployment

Vercel – Frontend hosting

Render – Backend hosting

Neon – Managed PostgreSQL database

6. System Architecture

NyumbaCare uses a client-server architecture.

Users access the React frontend through a web browser.

The frontend communicates with the NestJS backend through HTTP API requests.

The backend handles authentication, validation, business logic and access control.

Prisma ORM manages database operations.

PostgreSQL, hosted on Neon, stores the application data.

                 USERS
                   |
                   v
          REACT FRONTEND
              (Vercel)
                   |
                   v
           NESTJS REST API
              (Render)
                   |
                   v
             PRISMA ORM
                   |
                   v
           POSTGRESQL DB
                (Neon)

7. Live Deployment

The application is publicly deployed.

Component

Platform

URL

Frontend

Vercel

https://nyumbacare.vercel.app

Backend API

Render

https://nyumbacare-api.onrender.com

Database

Neon

PostgreSQL

Live application: https://nyumbacare.vercel.app

The backend root endpoint returns a basic response to confirm that the API is reachable.

8. Project Structure

nyumbacare/
├── api/
│ ├── prisma/
│ ├── src/
│ ├── test/
│ ├── prisma.config.ts
│ └── package.json
│
├── client/
│ ├── src/
│ ├── public/
│ └── package.json
│
├── docs/
├── README.md
├── DEPLOYMENT.md
└── .gitignore

9. Installation and Local Setup

Prerequisites

Install the following:

Node.js

npm

Git

A PostgreSQL database (or a Neon PostgreSQL database)

Step 1: Clone the repository

git clone https://github.com/davisnguthu-tech/nyumbacare.git
cd nyumbacare

Step 2: Set up the backend

cd api
npm install

Create an .env file inside the api directory with the following variables:

DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secure_jwt_secret"
FRONTEND_URL="http://localhost:5173"

Use your own database connection string and a secure JWT secret. Never commit environment files or credentials to GitHub.

Generate the Prisma Client and build the backend:

npm run build

Apply database migrations when setting up a fresh database:

npx prisma migrate deploy

To seed the database with the configured demonstration data, run:

npx prisma db seed

Start the backend in development mode:

npm run start:dev

The local API runs at:

http://localhost:3000

Step 3: Set up the frontend

Open another terminal:

cd nyumbacare/client
npm install

Create a .env file inside the client directory:

VITE_API_URL=http://localhost:3000

Start the frontend:

npm run dev

The frontend runs at:

http://localhost:5173

10. Testing

The backend uses Jest and Supertest for automated testing.

From the api directory:

Run unit and service tests

npm test

Run end-to-end tests

npm run test:e2e

Check TypeScript compilation

npx tsc --noEmit

The project has previously passed a test run covering 28 test suites and 210 tests. Run the commands above again against the final submission version to verify the latest state.

11. Screenshots

The following screenshots should be included to demonstrate the working application.

Save the screenshots in docs/screenshots/ and use the filenames below.

Dashboard

Login Page

Buildings and Housing Units

Residents Management

Maintenance Management

Bookings and Facilities

12. Security and Configuration

Authentication uses JWT.

Passwords are hashed using bcryptjs.

Protected endpoints use role-based access controls.

Request validation is implemented using NestJS validation pipes.

Database credentials and authentication secrets are managed through environment variables.

Cross-origin requests are restricted to configured frontend origins.

13. Project Status

Deployed and operational.

NyumbaCare is an individual capstone project with a live React frontend, NestJS backend and PostgreSQL database.

The application demonstrates how digital tools can support residential estate administration, maintenance coordination, resident services and sustainability monitoring.

14. Author and Repository

Project: NyumbaCare – Affordable Housing Estate Management System

Repository: github.com/davisnguthu-tech/nyumbacare

Live Application: https://nyumbacare.vercel.app

Backend API: https://nyumbacare-api.onrender.com

Developed as an individual capstone project.

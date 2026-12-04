# NyumbaCare – Deployment Documentation

## 1. Overview

This document records the deployment process for NyumbaCare, including the frontend, backend and database configuration.

The application will use:

- Vercel – Frontend hosting.
- Vercel – Backend API hosting.
- Neon – PostgreSQL database hosting.
- GitHub – Source code and version control.

## 2. Frontend Deployment (client/)

Platform: Vercel

Framework: React

Deployment steps:

1. Connect the NyumbaCare GitHub repository to Vercel.
2. Create a frontend Vercel project.
3. Set the Root Directory to `client`.
4. Configure the required environment variables.
5. Deploy the application.
6. Verify that the frontend loads correctly.

## 3. Backend Deployment (api/)

Platform: Vercel

Framework: NestJS

Deployment steps:

1. Create a separate Vercel project using the same GitHub repository.
2. Set the Root Directory to `api`.
3. Configure the database connection and authentication environment variables.
4. Configure the NestJS deployment.
5. Deploy the API.
6. Verify the API endpoints.

## 4. Database Deployment

Platform: Neon PostgreSQL

1. Create a Neon PostgreSQL database.
2. Obtain the database connection string.
3. Configure the database URL in the backend environment variables.
4. Run Prisma migrations.
5. Verify database connectivity.

## 5. Continuous Deployment

GitHub will be connected to both Vercel projects.

Changes pushed to the `main` branch will trigger automatic deployments.

Feature branches may be used for development and preview deployments.

## 6. Environment Variables

Sensitive environment variables must be configured through the hosting platform and must never be committed to GitHub.

The final environment variable list will be documented when the application configuration is complete.

## 7. Deployment Verification

The following will be verified before submission:

- Frontend is publicly accessible.
- Backend API is publicly accessible.
- Database connection works in production.
- Authentication works in production.
- Core application features work correctly.
- Production deployment matches the submitted GitHub repository.

## 8. Deployment Issues and Resolutions

Deployment issues and their resolutions will be documented here as they arise.

## 9. Live Application URLs

- Frontend: To be added.
- Backend API: To be added.
- Main application: To be added.

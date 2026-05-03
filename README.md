# Flowdesk - Task Management System

Flowdesk is a full-stack task management system built with React, Vite, Node.js, Express, and PostgreSQL.

## Project Structure

This is a monorepo containing:
- `/client`: React frontend using Vite and TailwindCSS
- `/server`: Node.js + Express backend

## Environment Variables

You need to set the following environment variables. An example is provided in `.env.example`.

### Server (`server/.env`):
- `DATABASE_URL`: PostgreSQL connection string.
- `JWT_SECRET`: Secret key for JWT signing.
- `PORT`: Server port (default 3000).
- `CLIENT_URL`: URL of the frontend for CORS (e.g., http://localhost:5173).

### Client (`client/.env`):
- `VITE_API_URL`: URL of the backend API (e.g., http://localhost:3000/api).

## Local Setup

1. **Database:**
   Ensure PostgreSQL is running and create a database (e.g., `flowdesk`).
   Load the schema: `psql -U postgres -d flowdesk -f server/db/schema.sql`

2. **Server:**
   ```bash
   cd server
   npm install
   # Set up .env with your DATABASE_URL and JWT_SECRET
   npm run dev # or node index.js
   ```

3. **Client:**
   ```bash
   cd client
   npm install
   # Set up .env with VITE_API_URL
   npm run dev
   ```

## Railway Deployment Steps

This application can be deployed to Railway as two separate services.

1. **Database:**
   - Create a PostgreSQL database in your Railway project.

2. **Server (Backend):**
   - Create a new service from the GitHub repository.
   - Set the Root Directory to `/server`.
   - Add Environment Variables:
     - `DATABASE_URL`: Link to your Railway PostgreSQL service.
     - `JWT_SECRET`: Generate a secure random string.
     - `PORT`: `3000` (or Railway default)
     - `CLIENT_URL`: Set this later to your deployed frontend URL.

3. **Client (Frontend):**
   - Create another service from the same GitHub repository.
   - Set the Root Directory to `/client`.
   - Add Environment Variables:
     - `VITE_API_URL`: The URL of your deployed backend + `/api` (e.g., `https://your-backend.railway.app/api`).
   - After deploying, update the backend's `CLIENT_URL` to match the frontend URL.

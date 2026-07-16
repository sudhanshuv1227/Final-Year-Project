# Final-Year-Project

Personal Finance Manager is a full-stack budgeting app with separate backend and frontend apps for tracking transactions, budgets, goals, alerts, and financial insights.

## Project Structure

- `Backend/` - Node, Express and MongoDB API
- `Frontend/` - React client

## Prerequisites

- Node.js 18+
- MongoDB connection string
- Gmail app password if you want email reminders and alerts

## Backend Setup

```bash
cd Backend
npm install
```

Create a `.env` file from `.env.example` and fill in your values.

Important variables:

- `PORT` - defaults to `5000`
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - secret used for auth tokens
- `EMAIL_USER` and `EMAIL_PASSWORD` - email credentials for reminders
- `FRONTEND_URL` - frontend URL for links in emails
- `CORS_ORIGIN` - allowed frontend origin

Run the backend:

```bash
npm run dev
```

## Frontend Setup

```bash
cd Frontend
npm install
```

Create a `.env` file for the client if you want to override the API URL.

The frontend reads `REACT_APP_API_URL` and defaults to `http://localhost:5000/api`.

Run the frontend:

```bash
npm start
```

## Build

```bash
cd Frontend
npm run build
```

## API Check

When the backend is running, `GET /` returns:

```json
{ "message": "Personal Finance Manager API" }
```

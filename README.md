# Warehouse Management System – Frontend

A responsive warehouse management application built with React and TypeScript. It provides role-based access to warehouse operations, pallet management, shuttle monitoring, and dashboard analytics.

## Features

- **Authentication:** Login using JWT-based authentication.
- **Role-based access:** Admin, Auditor, and Technician roles.
- **Dashboard:** Warehouse occupancy statistics and historical occupancy chart.
- **Warehouse view:** Interactive 5×5 warehouse grid with location status.
- **Pallet management:** Load, view, filter, and unload pallets.
- **Shuttle monitoring:** View shuttle status and battery level.
- **User management:** Admin can create and manage users and roles.
- **Automatic updates:** Dashboard and operational data refresh periodically.
- **Responsive interface:** Built with Material UI.

## Technology Stack

- React
- TypeScript
- Vite
- Material UI
- Axios
- React Router
- Recharts
- Playwright

## Live Application

**Frontend:**  
https://warehouse-management-ui-tau.vercel.app

**Backend API:**  
https://warehouse-management-api-tttx.onrender.com

**Login Page:**  
https://warehouse-management-ui-tau.vercel.app/login

## Prerequisites

- Node.js
- npm
- Running Warehouse Management System backend

## Installation

Clone the repository:

```bash
git clone https://github.com/ShubhamMalvi/warehouse-management-ui.git
cd warehouse-management-ui
```

Install dependencies:

```bash
npm install
```

Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

For the deployed application, the Vercel production environment uses the deployed backend API URL.

## Run the Application

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:5173
```

The backend must also be running for authentication and API-powered features to work.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm start` | Start server using the configured start script |
| `npm run build` | Build production frontend |
| `npm run lint` | Run lint checks |
| `npm test` | Run Playwright tests |
| `npm run preview` | Preview production build |

## User Roles

| Role | Permissions |
|---|---|
| Admin | Full access, including user administration |
| Auditor | Read-only access to dashboard, warehouse, pallets, and shuttles |
| Technician | Operational access, including pallet loading and unloading |

Permissions are enforced by the backend API.

## Testing

Run the frontend tests:

```bash
npm test
```

Build the production application:

```bash
npm run build
```

## Backend Repository

The Django REST Framework backend is maintained separately:

https://github.com/ShubhamMalvi/warehouse-management-api

## Configuration

The frontend uses the `VITE_API_BASE_URL` environment variable to determine the backend API base URL.

Do not commit `.env` files or private credentials to GitHub.

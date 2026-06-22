# Innovexa Catalyst - Freelance Project Marketplace

Innovexa Catalyst is a full-stack, production-ready freelance marketplace where clients can post projects and hire freelancers, and freelancers can bid on projects, manage their work, and communicate in real-time.

## Features

- **Authentication & Profiles**: Secure JWT-based registration and login with role-based access control (Client vs Freelancer).
- **Project Board**: Clients can post projects with budgets, categories, and deadlines. Freelancers can browse, search, and filter projects.
- **Bidding System**: Freelancers can submit proposals and bids. Clients can review, accept, or reject bids.
- **Contracts & Milestones**: Accepted bids automatically generate contracts with manageable payment milestones and escrow workflows.
- **Real-Time Messaging**: Built-in chat system using Socket.io allowing seamless communication between Clients and Freelancers within a contract.
- **Admin Dashboard**: Platform oversight with real-time statistics on users, projects, and active contracts.

## Technology Stack

**Frontend:**
- React 19 (Vite)
- Tailwind CSS 4
- Redux Toolkit (Authentication State)
- React Query (Data Fetching & Caching)
- React Hook Form & Zod (Validation)
- Socket.io Client

**Backend:**
- Node.js & Express.js
- TypeScript
- Prisma ORM
- PostgreSQL (Local file-based via Prisma dev.db for testing)
- JWT Authentication
- Socket.io (WebSockets)
- Helmet & Express Rate Limit (Security)

## Getting Started

### Prerequisites
- Node.js (v18 or newer)
- npm or yarn

### 1. Backend Setup
Navigate to the backend directory and install dependencies:
```bash
cd marketplace/backend
npm install
```

Set up the database:
```bash
npx prisma db push
```

Start the backend server (runs on `http://localhost:5001`):
```bash
npm run dev
```

### 2. Frontend Setup
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd marketplace/frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```
The application will be accessible at `http://localhost:5174` (or the port specified in your terminal).

## Roles
When registering, you can choose to be a **Client** (to post jobs and hire) or a **Freelancer** (to bid on jobs and work).

## License
Private / Proprietary. Created for Innovexa Catalyst Case Study.

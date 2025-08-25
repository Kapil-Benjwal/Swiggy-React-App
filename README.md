### eLog Pharma – Machines Cleaning Log (RBAC)

Stack:
- Server: Node.js, Express, Sequelize (Postgres), JWT, Zod
- Client: React (Vite + TS), Tailwind CSS v4, Redux Toolkit, React Router

#### Prerequisites
- Node 18+ and npm
- Docker (optional, for running Postgres easily)

#### Setup
1) Server
```
cp server/.env.example server/.env
cd server && npm i
```

2) Client
```
cp client/.env.example client/.env
cd client && npm i
```

#### Run Postgres
- With Docker Compose:
```
docker compose up -d db
```
Alternatively, point `server/.env` to an existing Postgres instance.

#### Migrate + Seed
```
cd server
npm run migrate
npm run seed
```

#### Start Apps
- Server:
```
cd server && npm run dev
```
- Client:
```
cd client && npm run dev
```

Server runs on http://localhost:4000, client on http://localhost:5173.

Seeded admin user: admin@example.com / admin123


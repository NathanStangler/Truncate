# Truncate URL Shortener

Truncate is a full-stack URL shortener and analytics platform. It allows users to create short URLs, track redirects, view geolocation and device analytics, and manage users and links using an admin dashboard.

## Features

- **Shorten URLs**: Instantly create short, trackable links.
- **Analytics**: View detailed analytics for each link, including visits, referrers, geolocation, device, browser, and more.
- **User Management**: Admins can view, ban, and delete users.
- **URL Management**: Admins can view, edit, and delete URLs.
- **Authentication**: Secure login and registration with JWT-based authentication.
- **Access Roles**: Admin and user roles with protected routes.
- **Responsive UI**: Built with React and Material UI.

## Frameworks/Libraries

- **Frontend**: React, TypeScript, Material UI, Vite
- **Backend**: Go, Fiber, PostgreSQL

## Getting Started

1. **Clone the repository**

```sh
git clone https://github.com/NathanStangler/Truncate.git
cd truncate
```

2. **Configure the .env for both the frontend and backend**

3. **Start the PostgreSQL database**

Start the development database using Docker by running

```sh
./scripts/dev-run-database.sh
```

> **Note:** If you are running Docker on Windows or Mac, you may need to set `DB_HOST=host.docker.internal` in your backend `.env` file to allow the backend to connect to the database.

4. **Start the frontend and backend using Docker**

```sh
./scripts/start.sh
```

5. **Navigate to the application**

- Frontend: [http://localhost:3000](http://localhost:3000)
- Backend API: [http://localhost:8080](http://localhost:8080)

6. **Stop the frontend and backend**

```sh
./scripts/stop.sh
```

## Development

### Run the backend without Docker

```sh
./scripts/dev-run-backend.sh
```

### Run the frontend without Docker

```sh
./scripts/dev-run-frontend.sh
```

### Build the Docker images

```sh
./scripts/build.sh
```

## Environment Variables

### Backend

```
DB_HOST=localhost
DB_PORT=5432
DB_USER=truncate_user
DB_PASSWORD=truncate_password
DB_NAME=truncate_db

SECRET_KEY=secret

SITE_URL=http://localhost:8080/
```

### Frontend

```
VITE_BACKEND_IP=http://localhost:8080
```
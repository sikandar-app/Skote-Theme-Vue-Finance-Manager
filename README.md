# Skote Theme Vue Finance Manager

Skote Theme Vue Finance Manager is a Vue 3 admin dashboard project based on the Skote theme. It provides finance management and administrative screens for orders, payments, expenses, transfers, bills, users, roles, permissions, settings, and database sync workflows.

## Tech Stack

- Vue 3
- Vue Router 4
- Vuex 4
- Axios
- Bootstrap 5 + BootstrapVue Next
- ApexCharts
- Tailwind CSS

## Main Features

- Dashboard with financial summary cards and charts
- Order, product, customer, and bill management
- Payment, expense, and transfer tracking
- User, role, and permission management
- Settings management for accounts, statuses, shipping services, payment types, utilities, and expense types
- Import/sync screens for external data

## Requirements

- Node.js 18 or newer recommended
- Yarn or npm
- A running backend API

## Installation

1. Install dependencies:

```bash
yarn install
```

2. Copy environment variables:

```bash
cp .env.example .env
```

If you are on Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

3. Update `.env` if your backend is not running on the default URL:

```env
VUE_APP_URL=http://localhost:8080/
VUE_APP_API_BASE_URL=http://127.0.0.1:8000
VUE_APP_DEFAULT_AUTH=laravelBackend
VUE_APP_I18N_LOCALE=en
VUE_APP_I18N_FALLBACK_LOCALE=en
EMPTY_VALUE="N/A"
```

4. Start the development server:

```bash
yarn serve
```

5. Open the app in your browser:

```text
http://localhost:8080
```

## Available Scripts

```bash
yarn serve
```

Runs the app in development mode.

```bash
yarn build
```

Builds the app for production.

```bash
yarn lint
```

Runs ESLint.

## Backend

This repository does not contain the backend. The frontend is configured to work with a separate Laravel-style API.

### Expected backend behavior

- Base server URL is set with `VUE_APP_API_BASE_URL`
- API requests are sent to:

```text
{VUE_APP_API_BASE_URL}/api/v1
```

- Authentication uses a bearer token stored in `localStorage`
- Login request:

```text
POST /api/v1/login
```

- Protected requests send:

```text
Authorization: Bearer <token>
```

- File and image links are also built from the backend base URL:

```text
{VUE_APP_API_BASE_URL}/storage/
```

### Backend endpoints used by the frontend

The UI expects endpoints for resources such as:

- `/login`
- `/dashboard`
- `/orders`
- `/products`
- `/customers`
- `/bills`
- `/payments`
- `/expenses`
- `/transfers`
- `/users`
- `/roles`
- `/permissions`
- `/settings/...`
- `/db-sync/...`

### Login response shape

The frontend expects the login response to include:

```json
{
  "token": "jwt-or-api-token",
  "user": {},
  "role": "admin",
  "permissions": [],
  "currency": "PKR"
}
```

## Project Structure

```text
src/
  components/        Shared UI components
  helpers/           Utility helpers and permission logic
  router/            Routes, layouts, and page views
  services/          Axios API client
  state/             Vuex store modules
  assets/            Images, fonts, and CSS
  design/            SCSS theme files
```

## Notes

- Default currency handling appears to be PKR in the dashboard and finance views.
- Route access is permission-based.
- The app depends on backend-provided permissions and resource data to function correctly.

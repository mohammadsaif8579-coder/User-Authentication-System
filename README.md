# User Authentication System

A full-stack authentication app built with React, Vite, Express, MongoDB, Mongoose, bcrypt, and JWT. It includes registration, login, a protected dashboard, logout, and an admin-only API.

## Requirements

- Node.js 20.19 or newer
- MongoDB (local or hosted)
- npm

## Setup

1. Configure the API:

   ```powershell
   cd server
   Copy-Item .env.example .env
   ```

   Set `MONGODB_URI` and replace `JWT_SECRET` with a randomly generated secret of at least 32 characters. For example:

   ```powershell
   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
   ```

2. Install dependencies:

   ```powershell
   cd server
   npm install
   cd ..\client
   npm install
   ```

3. Start MongoDB, then run each application in a separate terminal:

   ```powershell
   cd server
   npm run dev
   ```

   ```powershell
   cd client
   npm run dev
   ```

4. Open the Vite URL printed in the client terminal (normally `http://127.0.0.1:5173`).

The client uses `https://user-authentication-system-vee3.onrender.com` by default. To change it, set `VITE_API_URL` in `client/.env` to the backend origin without an `/api` suffix. Set `CLIENT_ORIGIN` in `server/.env` to the exact client origin.

## Environment variables

| Variable | Required | Description |
| --- | --- | --- |
| `PORT` | No | API port; defaults to `5000` |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret of at least 32 characters used to sign tokens |
| `CLIENT_ORIGIN` | No | Allowed browser origin; defaults to `http://127.0.0.1:5173` |
| `NODE_ENV` | No | Node.js runtime mode |
| `VITE_API_URL` | No | Backend origin used by the client; defaults to `https://user-authentication-system-vee3.onrender.com` |

Never commit `.env` files or expose `JWT_SECRET` to the client.

## API

All responses are JSON. Successful login sets an HttpOnly `auth_token` cookie; send requests with credentials enabled. The React client is already configured to do this.

### `POST /api/auth/register`

Creates a normal user. Admin role cannot be set during public registration.

```json
{
  "name": "Ada Lovelace",
  "email": "ada@example.com",
  "password": "correct horse battery",
  "confirmPassword": "correct horse battery"
}
```

Returns `201` with a success message. Duplicate email returns `409`; invalid input returns `400`.

### `POST /api/auth/login`

```json
{
  "email": "ada@example.com",
  "password": "correct horse battery"
}
```

Returns the safe user profile and sets a one-hour HttpOnly JWT cookie. Invalid credentials return `401`.

### `GET /api/auth/me`

Requires a valid auth cookie. Returns the current user's name, email, role, ID, creation date, login count, last login and token expiry. Invalid or expired credentials return `401`.

### `PATCH /api/auth/profile`

Requires authentication. Accepts `{ "name": "Ada Lovelace" }` to update the current user's name.

### `GET /api/auth/security`

Requires authentication. Returns JWT session status and expiration, password hashing status, account status, and last login.

### `PUT /api/auth/password`

Requires authentication. Accepts `currentPassword`, `newPassword`, and `confirmPassword`. Verifies the current password, updates its bcrypt hash, invalidates other sessions, and keeps the current session active.

### `GET /api/auth/activity`

Requires authentication. Returns up to 100 of the current account's creation, login, logout, failed-login, profile, and password-change events.

### `POST /api/auth/logout`

Clears the auth cookie. Returns a success message.

### `GET /api/admin/dashboard`

Requires a valid auth cookie and the current database role `admin`. Returns total registered users, total successful logins, and seven-day login trend. Normal users receive `403`.

### `GET /api/admin/users?search=email&page=1&limit=50`

Admin-only paginated user list. Search matches email addresses.

### `PATCH /api/admin/users/:id/role`

Admin-only. Accepts `{ "role": "admin" }` or `{ "role": "user" }`. Self-role changes and demoting the last active admin are rejected.

### `DELETE /api/admin/users/:id`

Admin-only permanent deletion. Self-deletion and deleting the last active admin are rejected.

### `GET /api/admin/activity`

Admin-only. Returns up to 200 recent account and administrator events.

## Roles

New users always receive the `user` role. To test the admin route in a local development database, promote a user using the MongoDB shell after registration:

```javascript
db.users.updateOne(
  { email: "ada@example.com" },
  { $set: { role: "admin" } }
)
```

The API checks the current database role on protected requests. Sign out and back in to refresh the role shown in the UI.

To promote an existing account from the command line:

```powershell
cd server
npm run make-admin -- ada@example.com
```

## Security notes

- Passwords are hashed with bcryptjs (12 rounds); password hashes are never returned.
- JWTs expire after one hour and are sent in an HttpOnly, Secure, SameSite=None cookie so the Vercel frontend can authenticate to the Render API. HTTPS is required.
- HttpOnly cookies prevent JavaScript from reading the token, which reduces token theft via XSS compared with local storage. Cookies are sent automatically, so cookie-based authentication still requires careful CSRF controls. Keep credentialed CORS restricted to trusted origins, retain JSON-only state-changing routes, and consider CSRF tokens for additional protection. Serve the app over HTTPS.
- CORS allows only the configured client origin; secrets are read from server environment variables.
- Authentication endpoints have a rate limit; requests have a small JSON body limit.

## Verification checklist

1. Register a new account; verify it is stored with a bcrypt hash and `user` role.
2. Register the same email again; expect `409`.
3. Log in with the correct password; expect a cookie and dashboard navigation.
4. Log in with a wrong password; expect an error and no authenticated session.
5. Open `/dashboard` without a cookie; expect navigation to `/login`.
6. With a valid login cookie, load the dashboard and verify the profile information.
7. With an expired or invalid cookie, `GET /api/auth/me` returns `401` and dashboard access is denied.
8. Log out; verify the cookie is cleared and the login page is shown.
9. After logout, revisit `/dashboard`; expect navigation to `/login`.
10. Call the admin endpoint as a normal user (expect `403`), then promote an account and log in again (expect `200`).
11. Update the profile name, change the password, and verify activity records are added.
12. As an admin, search for users, change a role, and delete a non-admin test account.

## Scripts

- `server`: `npm run dev`, `npm start`
- `client`: `npm run dev`, `npm run build`, `npm run preview`

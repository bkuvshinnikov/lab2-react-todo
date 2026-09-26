# Authentication API

- `POST /api/auth/register` creates a user and stores an scrypt password hash.
- `POST /api/auth/login` accepts `email` and `password`, creates a seven-day session, and sets the HttpOnly `task_manager_session` cookie.
- `POST /api/auth/logout` removes the current session and clears the cookie.

The `sessions` collection stores a hash of the token, never the raw token. A TTL index removes expired sessions. Cookies use `SameSite=Lax`, `Secure` in production, and the root path.

Registration does not automatically sign the user in. The client shows a confirmation and the user logs in separately.

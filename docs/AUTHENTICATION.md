# Authentication API

All routes are served by the Next.js Node.js runtime. Apply database migrations V1, V2 and V3 before enabling these endpoints.

## Endpoints

- `POST /api/auth/register`: create an account. Requires `email`, `username`, `displayName`, and a password of 12-128 characters.
- `POST /api/auth/login`: authenticate with email and password.
- `POST /api/auth/refresh`: rotate a refresh token. Refresh tokens are single-use.
- `POST /api/auth/logout`: revoke the supplied refresh token/session.
- `GET /api/auth/me`: return the authenticated account.
- `PATCH /api/profile`: update the authenticated user's display name and/or bio.

## Web client

Use same-origin requests with credentials enabled. Access and refresh tokens are set in HttpOnly cookies; token values are intentionally omitted from the JSON response for browser clients.

## Expo / native client

Send `X-VYRO-Client: mobile` on login and refresh requests. The API returns access and refresh tokens in JSON for secure storage by the native app. Send the access token as `Authorization: Bearer <accessToken>`. Refresh tokens must be stored in the platform secure storage, never AsyncStorage or plain preferences. The mobile app must send the current refresh token in the JSON body when refreshing or logging out.

## Security configuration

- Set `AUTH_SECRET` to a cryptographically random value of at least 32 characters.
- Use HTTPS in production.
- Configure the ingress proxy to overwrite `X-Real-IP`; registration and login limits use this trusted header.
- Use a private PostgreSQL connection and least-privilege credentials.
- Passwords are hashed with Argon2id. Refresh tokens are opaque random values; only SHA-256 hashes are stored.
- Access tokens expire after 15 minutes. Refresh sessions expire after 30 days and rotate on use.
- Web refresh tokens are HttpOnly, Secure in production, SameSite=Strict cookies. Access cookies are HttpOnly and SameSite=Lax.

## Current limitations

Email verification, password reset, MFA, OAuth providers, session-management UI, and automated account recovery are not implemented yet. Add them before a public production launch. Rate limits currently use a PostgreSQL fixed window and require a trusted `X-Real-IP` header at the edge.

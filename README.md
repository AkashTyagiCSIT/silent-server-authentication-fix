# Silent Server Authentication Fix

A Node.js + Express + JWT authentication flow with OTP verification.

## Setup

```bash
npm install
npm start
```

## Auth Flow

### Step 1 — Login
```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"password123"}'
```
Copy the `loginSessionId` from the response. Check terminal for the OTP.

---

### Step 2 — Verify OTP
```bash
curl -s -c cookies.txt -X POST http://localhost:3000/auth/verify-otp \
  -H "Content-Type: application/json" \
  -d '{"loginSessionId":"<loginSessionId>","otp":"<OTP from console>"}'
```

---

### Step 3 — Exchange Session for JWT
```bash
curl -s -b cookies.txt -X POST http://localhost:3000/auth/token
```
Copy the `access_token` from the response.

---

### Step 4 — Access Protected Route
```bash
curl -s http://localhost:3000/protected \
  -H "Authorization: Bearer <access_token>"
```

## Env Variables

| Variable        | Description                    |
|----------------|--------------------------------|
| PORT           | Server port (default 3000)     |
| JWT_SECRET     | Secret for signing JWT tokens  |
| JWT_EXPIRES_IN | JWT expiry (e.g. 1h)           |
| COOKIE_SECRET  | Cookie signing secret          |
| VALID_PASSWORD | Hardcoded valid password       |
| SUCCESS_FLAG   | Flag returned on /protected    |

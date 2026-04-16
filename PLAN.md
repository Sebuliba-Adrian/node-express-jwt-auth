# PLAN — Move JWT secret to env var (security hardening)

## 1. Scope
**In scope:**
- `controllers/authController.js`: read JWT secret from `process.env.JWT_SECRET` instead of hardcoded `'net ninja secret'`.
- Fail-fast at module load if `JWT_SECRET` is missing AND `NODE_ENV === 'production'` — for dev, fall back to a clearly-marked "INSECURE_DEV_ONLY" string so existing tutorial flow still works.
- Add `.env.example` documenting the var.

**Out of scope:**
- MongoDB URI extraction (separate change, larger blast radius).
- Adding tests for the existing controller flows beyond characterization.
- Refactoring controller structure.
- Migrating Mongoose options.

## 2. Assumptions
- We will install `dotenv` at the top of app.js so env vars load from .env in dev.
- We must add Jest + supertest because no test infra exists.
- Tests run the controller in isolation, not the full app — we do NOT want to require a real Mongo connection.

## 3. Test plan
1. **`createToken_uses_env_secret`** — set `process.env.JWT_SECRET="custom"`, call `createToken("uid")`, decode the token, verify the signature with "custom" succeeds.
2. **`createToken_falls_back_in_dev`** — unset JWT_SECRET, NODE_ENV=development, createToken should still work (with insecure fallback).
3. **`createToken_throws_in_production_without_secret`** — unset JWT_SECRET, NODE_ENV=production, createToken should throw or the module should fail to load.
4. **Characterization** `signup_get_renders_signup_view` — pin existing behavior: `signup_get` calls `res.render('signup')`.
5. **Characterization** `login_get_renders_login_view` — pin existing behavior.

## 4. File plan
| File | Change | Purpose |
|---|---|---|
| `controllers/authController.js` | edit | Read JWT_SECRET from env, expose `createToken` for testing |
| `tests/authController.test.js` | new | All 5 tests |
| `.env.example` | new | Document JWT_SECRET |
| `package.json` | edit | Add jest + supertest devDeps, real test script |

## 5. Out-of-scope files (legacy guard)
Files we will NOT touch:
- `app.js` — MongoDB URI is here but separate change
- `models/User.js` — schema unchanged
- `middleware/authMiddleware.js` — separate concern
- `routes/authRoutes.js` — wiring unchanged
- All `views/*.ejs`

## 6. Rollback
`git revert HEAD~1..HEAD` removes the change, the test file, and the devDeps additions. The hardcoded secret comes back, but no functional regression.

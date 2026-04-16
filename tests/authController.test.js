const jwt = require('jsonwebtoken');

// Helper to (re-)load the controller with a clean module cache, since
// the JWT secret is read at module load time after our refactor.
function loadController() {
  jest.resetModules();
  return require('../controllers/authController');
}

describe('createToken (env-driven JWT secret)', () => {
  const ORIGINAL_ENV = { ...process.env };
  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  test('uses JWT_SECRET from env', () => {
    process.env.JWT_SECRET = 'custom-secret';
    const ctrl = loadController();
    const token = ctrl.createToken('user-123');
    const decoded = jwt.verify(token, 'custom-secret');
    expect(decoded.id).toBe('user-123');
  });

  test('falls back to insecure default in development', () => {
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'development';
    const ctrl = loadController();
    const token = ctrl.createToken('user-456');
    expect(typeof token).toBe('string');
    expect(token.length).toBeGreaterThan(20);
  });

  test('throws in production when JWT_SECRET is missing', () => {
    delete process.env.JWT_SECRET;
    process.env.NODE_ENV = 'production';
    expect(() => loadController()).toThrow(/JWT_SECRET/);
  });
});

describe('characterization: existing GET handlers render expected views', () => {
  test('signup_get renders signup view', () => {
    process.env.JWT_SECRET = 'x';
    const ctrl = loadController();
    const res = { render: jest.fn() };
    ctrl.signup_get({}, res);
    expect(res.render).toHaveBeenCalledWith('signup');
  });

  test('login_get renders login view', () => {
    process.env.JWT_SECRET = 'x';
    const ctrl = loadController();
    const res = { render: jest.fn() };
    ctrl.login_get({}, res);
    expect(res.render).toHaveBeenCalledWith('login');
  });
});

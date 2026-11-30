import jwt from 'jsonwebtoken';

const JWT_SECRET = () => process.env.JWT_SECRET;
const JWT_EXPIRES_IN = () => process.env.JWT_EXPIRES_IN || '7d';

/**
 * Generate a signed JWT access token
 */
export const generateToken = (payload) => {
  let id;
  let extra = {};
  if (typeof payload === 'object' && payload !== null) {
    id = String(payload.id || payload._id);
    extra = {
      username: payload.username,
      displayName: payload.displayName,
      email: payload.email,
      isDemo: Boolean(payload.isDemoSession || payload.isDemo),
    };
  } else {
    id = String(payload);
  }

  return jwt.sign({ id, ...extra }, JWT_SECRET(), {
    expiresIn: JWT_EXPIRES_IN(),
  });
};

/**
 * Generate a longer-lived refresh token
 */
export const generateRefreshToken = (payload) => {
  const id = typeof payload === 'object' && payload !== null
    ? String(payload.id || payload._id)
    : String(payload);
  return jwt.sign({ id }, JWT_SECRET(), {
    expiresIn: '30d',
  });
};

/**
 * Verify and decode a JWT
 */
export const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET());
};

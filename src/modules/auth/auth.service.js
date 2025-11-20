// src/modules/auth/auth.service.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../../models');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1d';

// Helper: strip password_hash before sending to client
function sanitizeUser(userInstance) {
  if (!userInstance) return null;
  const user = userInstance.toJSON();
  delete user.password_hash;
  return user;
}

// REGISTER
async function register({ name, email, password, role }) {
  // 0. Basic validation
  if (!name || !email || !password) {
    const err = new Error('Name, email and password are required');
    err.code = 'VALIDATION_ERROR';
    err.statusCode = 400;
    throw err;
  }

  // 1. Check if user already exists
  const existing = await User.findOne({ where: { email } });
  if (existing) {
    const err = new Error('User with this email already exists');
    err.code = 'EMAIL_EXISTS';
    err.statusCode = 400;
    throw err;
  }

  // 2. Hash password
  const salt = await bcrypt.genSalt(10);
  const password_hash = await bcrypt.hash(password, salt);

  // 3. Create user
  const user = await User.create({
    name,
    email,
    password_hash,
    role: role || 'TESTER',
  });

  const cleanUser = sanitizeUser(user);

  // 4. Generate JWT
  const token = jwt.sign(
    { userId: cleanUser.id, email: cleanUser.email, role: cleanUser.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return { user: cleanUser, token };
}

// LOGIN
async function login({ email, password }) {
  if (!email || !password) {
    const err = new Error('Email and password are required');
    err.code = 'VALIDATION_ERROR';
    err.statusCode = 400;
    throw err;
  }

  // 1. Find user by email
  const user = await User.findOne({ where: { email } });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.code = 'INVALID_CREDENTIALS';
    err.statusCode = 401;
    throw err;
  }

  // 2. Compare password
  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    const err = new Error('Invalid email or password');
    err.code = 'INVALID_CREDENTIALS';
    err.statusCode = 401;
    throw err;
  }

  const cleanUser = sanitizeUser(user);

  // 3. Generate JWT
  const token = jwt.sign(
    { userId: cleanUser.id, email: cleanUser.email, role: cleanUser.role },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return { user: cleanUser, token };
}

// LOGOUT (stateless JWT)
// For now this just tells the client to clear the token.
// If you later add a token blacklist / refresh tokens, you can handle revocation here.
async function logout(/* { token, user } = {} */) {
  return {
    message: 'Logged out successfully',
  };
}

module.exports = {
  register,
  login,
  logout,
};

// src/modules/auth/auth.service.js
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User } = require('../../models');

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRES_IN = '24h';

/**
 * Register new user
 */
async function register({ name, email, password, role }) {
  // Validate role
  const validRoles = ['ADMIN', 'ENROLLED', 'NON_ENROLLED'];
  if (role && !validRoles.includes(role)) {
    const err = new Error('Invalid role. Must be ADMIN, ENROLLED, or NON_ENROLLED');
    err.code = 'VALIDATION_ERROR';
    throw err;
  }

  // Check if user already exists
  const existingUser = await User.findOne({ where: { email } });
  if (existingUser) {
    const err = new Error('User with this email already exists');
    err.code = 'EMAIL_EXISTS';
    throw err;
  }

  // Hash password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  // Create user (default role: NON_ENROLLED)
  const user = await User.create({
    name,
    email,
    password_hash: passwordHash,
    role: role || 'NON_ENROLLED',
  });

  // Generate token
  const token = jwt.sign(
    {
      id: user.id,
      userId: user.id, // Include both for compatibility
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token,
  };
}

/**
 * Login user
 */
async function login({ email, password }) {
  // Find user
  const user = await User.findOne({ where: { email } });
  if (!user) {
    const err = new Error('Invalid email or password');
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  // Verify password
  const isValidPassword = await bcrypt.compare(password, user.password_hash);
  if (!isValidPassword) {
    const err = new Error('Invalid email or password');
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  // Generate token
  const token = jwt.sign(
    {
      id: user.id,
      userId: user.id, // Include both for compatibility
      email: user.email,
      role: user.role,
    },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
    token,
  };
}

/**
 * Get current user profile
 */
async function getProfile(userId) {
  const { User, Role } = require('../../models');
  
  const user = await User.findByPk(userId, {
    attributes: ['id', 'name', 'email', 'role', 'created_at'],
    include: [
      {
        model: Role,
        as: 'roles',
        attributes: ['id', 'name', 'description', 'level'],
        through: { attributes: [] },
      },
    ],
  });

  if (!user) {
    throw new Error('User not found');
  }

  const userData = user.toJSON();
  
  // Return both legacy role field and new roles array
  return {
    id: userData.id,
    name: userData.name,
    email: userData.email,
    role: userData.role, // Legacy field
    roles: userData.roles || [], // New RBAC roles
    created_at: userData.created_at,
  };
}

module.exports = {
  register,
  login,
  getProfile,
};
const jwt = require('jsonwebtoken');

function signToken(payload) {
  const secret = process.env.JWT_SECRET || 'devsecret';
  return jwt.sign(payload, secret, { expiresIn: '100d' });
}

function verifyToken(token) {
  const secret = process.env.JWT_SECRET || 'devsecret';
  return jwt.verify(token, secret);
}

module.exports = { signToken, verifyToken };

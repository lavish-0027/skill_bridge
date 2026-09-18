import jwt from 'jsonwebtoken';

// Generates a signed JWT token containing user identifier and authorization role
const generateToken = (id, role) => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d',
  });
};

export default generateToken;

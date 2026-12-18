import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const jwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is required in production.');
  }
  return 'careertrack-development-secret';
};

export const signAuthToken = (user) =>
  jwt.sign({ sub: String(user._id), role: user.role }, jwtSecret(), {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

export const authenticate = async (req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required.' });
    }

    const decoded = jwt.verify(token, jwtSecret());
    const user = await User.findById(decoded.sub).select('-password').lean();
    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists.' });
    }

    if (decoded.role !== user.role || !user.isActive || !user.emailVerified) {
      return res.status(403).json({
        success: false,
        message: 'Account is unavailable.',
      });
    }

    if (
      user.passwordChangedAt &&
      decoded.iat * 1000 < new Date(user.passwordChangedAt).getTime()
    ) {
      return res.status(401).json({ success: false, message: 'Session expired.' });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
    }
    return next(error);
  }
};

export const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'You do not have permission to perform this action.',
    });
  }
  return next();
};

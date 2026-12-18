import crypto from 'node:crypto';
import User, { USER_ROLES } from '../models/User.js';
import { signAuthToken } from '../middleware/auth.js';
import { sendPasswordResetEmail } from '../services/emailService.js';
import { validatePassword } from '../utils/passwordPolicy.js';

const publicUser = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  companyName: user.companyName || '',
});

const genericForgotPasswordResponse = {
  success: true,
  message: 'If an eligible account exists, a password reset link has been sent.',
};

const createResetToken = () => {
  const token = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
  return { token, tokenHash };
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, confirmPassword, role, companyName } = req.body;
    const passwordError = validatePassword(password);
    if (
      !name ||
      !email ||
      !password ||
      password !== confirmPassword ||
      !USER_ROLES.includes(role) ||
      passwordError ||
      (role === 'recruiter' && !companyName)
    ) {
      return res.status(400).json({
        success: false,
        message:
          passwordError ||
          'Please provide valid account details and matching passwords.',
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail }).lean();
    if (existing) {
      return res.status(409).json({ success: false, message: 'Email is already registered.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      password,
      role,
      companyName: role === 'recruiter' ? String(companyName).trim() : undefined,
    });

    return res.status(201).json({
      success: true,
      data: {
        token: signAuthToken(user),
        user: publicUser(user),
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password, role } = req.body;
    if (!email || !password || !USER_ROLES.includes(role)) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+password');
    if (
      !user ||
      user.role !== role ||
      !user.isActive ||
      !user.emailVerified ||
      !(await user.comparePassword(password))
    ) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    return res.status(200).json({
      success: true,
      data: {
        token: signAuthToken(user),
        user: publicUser(user),
      },
    });
  } catch (error) {
    return next(error);
  }
};

export const me = async (req, res) =>
  res.status(200).json({ success: true, data: publicUser(req.user) });

export const forgotPassword = async (req, res, next) => {
  try {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (email) {
      const user = await User.findOne({ email }).select(
        '+resetPasswordTokenHash +resetPasswordExpires'
      );

      if (user && user.isActive && user.emailVerified) {
        const { token, tokenHash } = createResetToken();
        const ttlMinutes = Number(process.env.PASSWORD_RESET_TTL_MINUTES) || 15;
        user.resetPasswordTokenHash = tokenHash;
        user.resetPasswordExpires = new Date(Date.now() + ttlMinutes * 60 * 1000);
        await user.save();

        const clientUrl = (process.env.CLIENT_URL || 'http://localhost:5173').replace(
          /\/$/,
          ''
        );
        try {
          await sendPasswordResetEmail({
            email: user.email,
            resetUrl: `${clientUrl}/reset-password/${token}`,
          });
        } catch (error) {
          user.resetPasswordTokenHash = undefined;
          user.resetPasswordExpires = undefined;
          await user.save();
          console.error(
            '[CareerTrack Email] Password reset email delivery failed.'
          );
        }
      }
    }

    return res.status(200).json(genericForgotPasswordResponse);
  } catch (error) {
    return next(error);
  }
};

export const resetPassword = async (req, res, next) => {
  try {
    const { password, confirmPassword } = req.body;
    const passwordError = validatePassword(password);
    if (passwordError || password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: passwordError || 'Passwords do not match.',
      });
    }

    const tokenHash = crypto
      .createHash('sha256')
      .update(String(req.params.token || ''))
      .digest('hex');
    const user = await User.findOne({
      resetPasswordTokenHash: tokenHash,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+password +resetPasswordTokenHash +resetPasswordExpires');

    if (!user || !user.isActive || !user.emailVerified) {
      return res.status(400).json({
        success: false,
        message: 'Reset link is invalid or expired.',
      });
    }

    user.password = password;
    user.resetPasswordTokenHash = undefined;
    user.resetPasswordExpires = undefined;
    user.passwordChangedAt = new Date();
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Password updated successfully. Please log in again.',
    });
  } catch (error) {
    return next(error);
  }
};

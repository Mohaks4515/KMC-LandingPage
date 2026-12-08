import { User } from '../models/User.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { clearAuthCookie, setAuthCookie, signAuthToken } from '../middleware/auth.js';
import { recordAudit } from '../utils/audit.js';

function serializeUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    phone: user.phone,
    designation: user.designation,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.validatedBody;
    const user = await User.findOne({ email: email.toLowerCase() }).select('+passwordHash');

    if (!user || !user.isActive) {
      return next(new AppError('Invalid email or password.', 401));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(new AppError('Invalid email or password.', 401));
    }

    user.lastLoginAt = new Date();
    await user.save();

    const token = signAuthToken(user);
    setAuthCookie(res, token);

    await recordAudit({
      user,
      action: 'LOGIN',
      resourceType: 'User',
      resourceId: user._id,
      req,
    });

    return sendSuccess(res, {
      message: 'Signed in successfully.',
      data: {
        token,
        user: serializeUser(user),
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function logout(req, res, next) {
  try {
    clearAuthCookie(res);
    if (req.user) {
      await recordAudit({
        user: req.user,
        action: 'LOGOUT',
        resourceType: 'User',
        resourceId: req.user._id,
        req,
      });
    }
    return sendSuccess(res, { message: 'Logged out successfully.' });
  } catch (err) {
    return next(err);
  }
}

export async function getMe(req, res) {
  return sendSuccess(res, {
    data: {
      user: serializeUser(req.user),
    },
  });
}

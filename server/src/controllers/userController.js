import { User } from '../models/User.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { recordAudit } from '../utils/audit.js';

export async function getUsers(req, res, next) {
  try {
    const users = await User.find()
      .select('-passwordHash')
      .sort({ role: 1, createdAt: -1 })
      .lean();
    return sendSuccess(res, { data: users });
  } catch (err) {
    return next(err);
  }
}

export async function createUser(req, res, next) {
  try {
    const { name, email, password, role, phone, designation } = req.validatedBody;
    const normalizedEmail = email.toLowerCase();
    const exists = await User.exists({ email: normalizedEmail });
    if (exists) {
      return next(new AppError('A team member with this email already exists.', 409));
    }

    const passwordHash = await User.hashPassword(password);
    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      role,
      phone: phone || '',
      designation: designation || 'Admissions Counsellor',
      isActive: true,
    });

    await recordAudit({
      user: req.user,
      action: 'CREATE_USER',
      resourceType: 'User',
      resourceId: user._id,
      details: { email: user.email, role: user.role },
      req,
    });

    const safeUser = user.toObject();
    delete safeUser.passwordHash;
    return sendSuccess(res, { status: 201, message: 'Team member created.', data: safeUser });
  } catch (err) {
    return next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id).select('+passwordHash');
    if (!user) return next(new AppError('User not found.', 404));

    const updates = req.validatedBody;
    if (updates.name !== undefined) user.name = updates.name;
    if (updates.role !== undefined) {
      if (req.user._id.toString() === user._id.toString() && updates.role !== 'ADMIN') {
        return next(new AppError('You cannot downgrade your own ADMIN role.', 400));
      }
      user.role = updates.role;
    }
    if (updates.phone !== undefined) user.phone = updates.phone;
    if (updates.designation !== undefined) user.designation = updates.designation;
    if (updates.isActive !== undefined) {
      if (req.user._id.toString() === user._id.toString() && updates.isActive === false) {
        return next(new AppError('You cannot deactivate your own account.', 400));
      }
      user.isActive = updates.isActive;
    }
    if (updates.password) {
      user.passwordHash = await User.hashPassword(updates.password);
    }

    await user.save();

    await recordAudit({
      user: req.user,
      action: 'UPDATE_USER',
      resourceType: 'User',
      resourceId: user._id,
      details: { role: user.role, isActive: user.isActive },
      req,
    });

    const safeUser = user.toObject();
    delete safeUser.passwordHash;
    return sendSuccess(res, { message: 'Team member updated.', data: safeUser });
  } catch (err) {
    return next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    if (req.user._id.toString() === req.params.id) {
      return next(new AppError('You cannot delete your own account.', 400));
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return next(new AppError('User not found.', 404));

    await recordAudit({
      user: req.user,
      action: 'DELETE_USER',
      resourceType: 'User',
      resourceId: req.params.id,
      details: { email: user.email },
      req,
    });

    return sendSuccess(res, { message: 'Team member deleted.' });
  } catch (err) {
    return next(err);
  }
}

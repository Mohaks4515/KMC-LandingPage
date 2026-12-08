import { Student } from '../models/Student.js';
import { Application } from '../models/Application.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { generateSequentialId } from '../utils/idGenerator.js';
import { normalizePhone } from '../utils/phone.js';
import { recordAudit } from '../utils/audit.js';

export async function getStudents(req, res, next) {
  try {
    const { search = '', country = '', status = '', page = '1', limit = '20' } = req.query;
    const filter = {};
    if (req.user.role === 'COUNSELLOR') {
      filter.assignedCounsellor = req.user._id;
    }
    if (country) filter.country = country;
    if (status) filter.status = status;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ fullName: regex }, { studentId: regex }, { email: regex }, { phone: regex }, { universityName: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const [items, total] = await Promise.all([
      Student.find(filter)
        .populate('assignedCounsellor', 'name email')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Student.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      data: items,
      meta: { total, page: pageNum, limit: limitNum, totalPages: Math.max(1, Math.ceil(total / limitNum)) },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createStudent(req, res, next) {
  try {
    const { fullName, phone, email, country, universityName, academicInfo, notes } = req.body;
    if (!fullName || !phone || !email || !country) {
      return next(new AppError('fullName, phone, email, and country are required.', 400));
    }

    const normalizedPhone = normalizePhone(phone);
    const normalizedEmail = String(email).toLowerCase().trim();
    const existing = await Student.findOne({
      $or: [{ email: normalizedEmail }, ...(normalizedPhone ? [{ normalizedPhone }] : [])],
    });
    if (existing) {
      return next(
        new AppError(
          `Duplicate student entry not allowed: phone or email already exists (Ref: ${existing.studentId}).`,
          409
        )
      );
    }

    const studentId = await generateSequentialId(Student, 'studentId', 'STU');
    const student = await Student.create({
      studentId,
      fullName,
      phone,
      normalizedPhone,
      email: normalizedEmail,
      country,
      universityName: universityName || '',
      academicInfo: academicInfo || {},
      assignedCounsellor: req.user._id,
      notes: notes || '',
    });

    await recordAudit({
      user: req.user,
      action: 'CREATE_STUDENT',
      resourceType: 'Student',
      resourceId: student.studentId,
      req,
    });

    return sendSuccess(res, { status: 201, message: 'Student record created.', data: student });
  } catch (err) {
    return next(err);
  }
}

export async function getStudentById(req, res, next) {
  try {
    const student = await Student.findById(req.params.id).populate('assignedCounsellor', 'name email role');
    if (!student) return next(new AppError('Student not found.', 404));

    if (
      req.user.role === 'COUNSELLOR' &&
      student.assignedCounsellor?._id?.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('Permission denied.', 403));
    }

    const applications = await Application.find({ student: student._id }).sort({ createdAt: -1 }).lean();
    return sendSuccess(res, { data: { student, applications } });
  } catch (err) {
    return next(err);
  }
}

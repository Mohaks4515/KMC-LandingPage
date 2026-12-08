import { Application } from '../models/Application.js';
import { Student } from '../models/Student.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { generateSequentialId } from '../utils/idGenerator.js';
import { recordAudit } from '../utils/audit.js';

export async function getApplications(req, res, next) {
  try {
    const { search = '', country = '', applicationStatus = '', page = '1', limit = '20' } = req.query;
    const filter = {};
    if (req.user.role === 'COUNSELLOR') {
      filter.assignedCounsellor = req.user._id;
    }
    if (country) filter.country = country;
    if (applicationStatus) filter.applicationStatus = applicationStatus;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ applicationId: regex }, { universityName: regex }, { country: regex }];
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 20));

    const [items, total] = await Promise.all([
      Application.find(filter)
        .populate('student', 'studentId fullName phone email academicInfo')
        .populate('assignedCounsellor', 'name email')
        .sort({ createdAt: -1 })
        .skip((pageNum - 1) * limitNum)
        .limit(limitNum)
        .lean(),
      Application.countDocuments(filter),
    ]);

    return sendSuccess(res, {
      data: items,
      meta: { total, page: pageNum, limit: limitNum, totalPages: Math.max(1, Math.ceil(total / limitNum)) },
    });
  } catch (err) {
    return next(err);
  }
}

export async function createApplication(req, res, next) {
  try {
    const { studentId, universityId, universityName, country, intake, applicationStatus, documentStatus, admissionStatus, remarks } =
      req.validatedBody;

    const student = await Student.findById(studentId);
    if (!student) return next(new AppError('Student not found.', 404));

    if (
      req.user.role === 'COUNSELLOR' &&
      student.assignedCounsellor?.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('Permission denied.', 403));
    }

    const escapedUni = String(universityName || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const normalizedIntake = intake || 'September 2026';
    const existingApp = await Application.findOne({
      student: student._id,
      universityName: new RegExp(`^${escapedUni}$`, 'i'),
      intake: normalizedIntake,
    });
    if (existingApp) {
      return next(
        new AppError(
          `Duplicate application not allowed: ${student.fullName} already has an application for ${universityName} (${normalizedIntake}).`,
          409
        )
      );
    }

    const applicationId = await generateSequentialId(Application, 'applicationId', 'APP');
    const application = await Application.create({
      applicationId,
      student: student._id,
      lead: student.lead || null,
      university: universityId || null,
      universityName,
      country,
      intake,
      applicationStatus,
      documentStatus,
      admissionStatus,
      assignedCounsellor: student.assignedCounsellor || req.user._id,
      remarks: remarks || '',
    });

    await recordAudit({
      user: req.user,
      action: 'CREATE_APPLICATION',
      resourceType: 'Application',
      resourceId: application.applicationId,
      req,
    });

    const populated = await Application.findById(application._id)
      .populate('student', 'studentId fullName phone email academicInfo')
      .populate('assignedCounsellor', 'name email');

    return sendSuccess(res, { status: 201, message: 'Application created.', data: populated });
  } catch (err) {
    return next(err);
  }
}

export async function updateApplication(req, res, next) {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return next(new AppError('Application not found.', 404));

    if (
      req.user.role === 'COUNSELLOR' &&
      application.assignedCounsellor?.toString() !== req.user._id.toString()
    ) {
      return next(new AppError('Permission denied.', 403));
    }

    const updates = req.validatedBody;
    Object.assign(application, updates);
    await application.save();

    await recordAudit({
      user: req.user,
      action: 'UPDATE_APPLICATION',
      resourceType: 'Application',
      resourceId: application.applicationId,
      details: updates,
      req,
    });

    const populated = await Application.findById(application._id)
      .populate('student', 'studentId fullName phone email academicInfo')
      .populate('assignedCounsellor', 'name email');

    return sendSuccess(res, { message: 'Application updated.', data: populated });
  } catch (err) {
    return next(err);
  }
}

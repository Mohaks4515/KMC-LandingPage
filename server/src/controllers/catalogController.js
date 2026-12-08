import { Country } from '../models/Country.js';
import { University } from '../models/University.js';
import { Testimonial } from '../models/Testimonial.js';
import { AppError, sendSuccess } from '../utils/apiResponse.js';
import { recordAudit } from '../utils/audit.js';

export async function getCountries(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true' && req.user;
    const filter = includeInactive ? {} : { isActive: true };
    const [countries, uniCounts] = await Promise.all([
      Country.find(filter).sort({ order: 1, name: 1 }).lean(),
      University.aggregate([
        { $match: { isActive: true } },
        { $group: { _id: '$countrySlug', count: { $sum: 1 } } },
      ]),
    ]);

    const countMap = new Map(uniCounts.map((u) => [u._id, u.count]));
    const enriched = countries.map((c) => ({
      ...c,
      universityCount: countMap.get(c.slug) || 0,
    }));

    return sendSuccess(res, { data: enriched });
  } catch (err) {
    return next(err);
  }
}

export async function getCountryBySlug(req, res, next) {
  try {
    const country = await Country.findOne({ slug: req.params.slug, isActive: true }).lean();
    if (!country) return next(new AppError('Country destination not found.', 404));

    const universities = await University.find({ countrySlug: country.slug, isActive: true })
      .sort({ order: 1, name: 1 })
      .lean();

    return sendSuccess(res, { data: { country, universities } });
  } catch (err) {
    return next(err);
  }
}

export async function createCountry(req, res, next) {
  try {
    const slug = String(req.body.slug || req.body.name || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const escapedName = String(req.body.name || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existing = await Country.findOne({
      $or: [{ slug }, ...(escapedName ? [{ name: new RegExp(`^${escapedName}$`, 'i') }] : [])],
    });
    if (existing) {
      return next(new AppError(`Duplicate entry not allowed: country "${existing.name}" already exists.`, 409));
    }

    const country = await Country.create({ ...req.body, slug });
    await recordAudit({
      user: req.user,
      action: 'CREATE_COUNTRY',
      resourceType: 'Country',
      resourceId: country.slug,
      req,
    });
    return sendSuccess(res, { status: 201, message: 'Country created.', data: country });
  } catch (err) {
    return next(err);
  }
}

export async function updateCountry(req, res, next) {
  try {
    const country = await Country.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!country) return next(new AppError('Country not found.', 404));
    await recordAudit({
      user: req.user,
      action: 'UPDATE_COUNTRY',
      resourceType: 'Country',
      resourceId: country.slug,
      req,
    });
    return sendSuccess(res, { message: 'Country updated.', data: country });
  } catch (err) {
    return next(err);
  }
}

export async function getUniversities(req, res, next) {
  try {
    const { search = '', country = '', course = '', featured = '', includeInactive = 'false' } = req.query;
    const filter = includeInactive === 'true' ? {} : { isActive: true };

    if (country) filter.countrySlug = country.toLowerCase();
    if (course) filter.course = new RegExp(course.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    if (featured === 'true') filter.isFeatured = true;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { city: regex }, { countryName: regex }];
    }

    const universities = await University.find(filter).sort({ order: 1, name: 1 }).lean();
    return sendSuccess(res, { data: universities });
  } catch (err) {
    return next(err);
  }
}

export async function getUniversityBySlug(req, res, next) {
  try {
    const university = await University.findOne({ slug: req.params.slug, isActive: true }).lean();
    if (!university) return next(new AppError('University not found.', 404));

    const related = await University.find({
      countrySlug: university.countrySlug,
      slug: { $ne: university.slug },
      isActive: true,
    })
      .limit(4)
      .lean();

    return sendSuccess(res, { data: { university, related } });
  } catch (err) {
    return next(err);
  }
}

export async function createUniversity(req, res, next) {
  try {
    const payload = { ...req.body };
    if (!payload.slug && payload.name) {
      payload.slug = payload.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }
    if (!payload.countrySlug && payload.countryName) {
      payload.countrySlug = payload.countryName.toLowerCase();
    }

    const escapedUniName = String(payload.name || '').trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const existingUni = await University.findOne({
      $or: [
        { slug: payload.slug },
        ...(escapedUniName ? [{ name: new RegExp(`^${escapedUniName}$`, 'i') }] : []),
      ],
    });
    if (existingUni) {
      return next(
        new AppError(`Duplicate entry not allowed: university "${existingUni.name}" already exists.`, 409)
      );
    }

    const university = await University.create(payload);
    await recordAudit({
      user: req.user,
      action: 'CREATE_UNIVERSITY',
      resourceType: 'University',
      resourceId: university.slug,
      req,
    });
    return sendSuccess(res, { status: 201, message: 'University added.', data: university });
  } catch (err) {
    return next(err);
  }
}

export async function updateUniversity(req, res, next) {
  try {
    const university = await University.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!university) return next(new AppError('University not found.', 404));
    await recordAudit({
      user: req.user,
      action: 'UPDATE_UNIVERSITY',
      resourceType: 'University',
      resourceId: university.slug,
      req,
    });
    return sendSuccess(res, { message: 'University updated.', data: university });
  } catch (err) {
    return next(err);
  }
}

export async function deleteUniversity(req, res, next) {
  try {
    const university = await University.findByIdAndDelete(req.params.id);
    if (!university) return next(new AppError('University not found.', 404));
    await recordAudit({
      user: req.user,
      action: 'DELETE_UNIVERSITY',
      resourceType: 'University',
      resourceId: university.slug,
      req,
    });
    return sendSuccess(res, { message: 'University deleted.' });
  } catch (err) {
    return next(err);
  }
}

export async function getTestimonials(req, res, next) {
  try {
    const includeInactive = req.query.includeInactive === 'true';
    const filter = includeInactive ? {} : { isActive: true };
    const items = await Testimonial.find(filter).sort({ order: 1, createdAt: -1 }).lean();
    return sendSuccess(res, { data: items });
  } catch (err) {
    return next(err);
  }
}

export async function createTestimonial(req, res, next) {
  try {
    const existing = await Testimonial.findOne({
      name: req.body.name?.trim(),
      country: req.body.country?.trim(),
      quote: req.body.quote?.trim(),
    });
    if (existing) {
      return next(new AppError('Duplicate entry not allowed: this testimonial already exists.', 409));
    }

    const item = await Testimonial.create(req.body);
    return sendSuccess(res, { status: 201, message: 'Testimonial created.', data: item });
  } catch (err) {
    return next(err);
  }
}

export async function updateTestimonial(req, res, next) {
  try {
    const item = await Testimonial.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!item) return next(new AppError('Testimonial not found.', 404));
    return sendSuccess(res, { message: 'Testimonial updated.', data: item });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTestimonial(req, res, next) {
  try {
    const item = await Testimonial.findByIdAndDelete(req.params.id);
    if (!item) return next(new AppError('Testimonial not found.', 404));
    return sendSuccess(res, { message: 'Testimonial deleted.' });
  } catch (err) {
    return next(err);
  }
}

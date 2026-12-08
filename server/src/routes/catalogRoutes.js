import { Router } from 'express';
import {
  createCountry,
  createTestimonial,
  createUniversity,
  deleteTestimonial,
  deleteUniversity,
  getCountries,
  getCountryBySlug,
  getTestimonials,
  getUniversities,
  getUniversityBySlug,
  updateCountry,
  updateTestimonial,
  updateUniversity,
} from '../controllers/catalogController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

// Public catalog endpoints
router.get('/countries', getCountries);
router.get('/countries/:slug', getCountryBySlug);
router.get('/universities', getUniversities);
router.get('/universities/:slug', getUniversityBySlug);
router.get('/testimonials', getTestimonials);

// Protected CRM catalog management
router.post('/countries', authenticate, authorizeRoles('ADMIN', 'MANAGER'), createCountry);
router.patch('/countries/:id', authenticate, authorizeRoles('ADMIN', 'MANAGER'), updateCountry);

router.post('/universities', authenticate, authorizeRoles('ADMIN', 'MANAGER'), createUniversity);
router.patch('/universities/:id', authenticate, authorizeRoles('ADMIN', 'MANAGER'), updateUniversity);
router.delete('/universities/:id', authenticate, authorizeRoles('ADMIN'), deleteUniversity);

router.post('/testimonials', authenticate, authorizeRoles('ADMIN', 'MANAGER'), createTestimonial);
router.patch('/testimonials/:id', authenticate, authorizeRoles('ADMIN', 'MANAGER'), updateTestimonial);
router.delete('/testimonials/:id', authenticate, authorizeRoles('ADMIN'), deleteTestimonial);

export default router;

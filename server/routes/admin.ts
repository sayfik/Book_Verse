import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.ts';
import { validateBody, validateLocalizedField } from '../middleware/validation.ts';

const VALID_ORDER_STATUSES = new Set([
  'pending',
  'confirmed',
  'preparing',
  'shipped',
  'delivered',
  'cancelled',
]);
const VALID_PAYMENT_STATUSES = new Set(['pending', 'successful', 'failed', 'refunded']);
const VALID_ROLES = new Set(['customer', 'admin']);
const SLUG_REGEX = /^[a-z0-9-]+$/;

export const adminRouter = Router();

// Verify authenticated session claims via Firebase Admin SDK
adminRouter.get('/session', requireAuth, (req, res) => {
  res.json({
    authenticated: true,
    user: req.user,
  });
});

// Verify admin-only access on the server
adminRouter.post('/verify', requireAuth, requireAdmin, (req, res) => {
  res.json({
    authorized: true,
    adminUid: req.user?.uid,
    email: req.user?.email,
    verifiedAt: new Date().toISOString(),
  });
});

// Server-side validation & admin gate for creating/updating a book
adminRouter.post(
  '/validate/book',
  requireAuth,
  requireAdmin,
  validateBody((body) => {
    const errors: string[] = [];
    if (typeof body.slug !== 'string' || !SLUG_REGEX.test(body.slug)) {
      errors.push('slug must contain lowercase letters, digits, or hyphens.');
    }
    errors.push(...validateLocalizedField(body.title, 'title', 200));
    errors.push(...validateLocalizedField(body.author, 'author', 160));
    if (typeof body.price !== 'number' || Number.isNaN(body.price) || body.price < 0 || body.price > 50000) {
      errors.push('price must be a number between 0 and 50000.');
    }
    if (typeof body.stock !== 'number' || !Number.isInteger(body.stock) || body.stock < 0 || body.stock > 100000) {
      errors.push('stock must be a non-negative integer.');
    }
    if (typeof body.isbn !== 'string' || body.isbn.trim().length < 5 || body.isbn.length > 40) {
      errors.push('isbn must be between 5 and 40 characters.');
    }
    return { valid: errors.length === 0, errors };
  }),
  (req, res) => {
    res.json({ valid: true, verifiedBy: req.user?.uid });
  }
);

// Server-side validation & admin gate for categories
adminRouter.post(
  '/validate/category',
  requireAuth,
  requireAdmin,
  validateBody((body) => {
    const errors: string[] = [];
    if (typeof body.slug !== 'string' || !SLUG_REGEX.test(body.slug)) {
      errors.push('slug must contain lowercase letters, digits, or hyphens.');
    }
    errors.push(...validateLocalizedField(body.name, 'name', 120));
    errors.push(...validateLocalizedField(body.description, 'description', 600));
    if (typeof body.displayOrder !== 'number' || body.displayOrder < 0 || body.displayOrder > 1000) {
      errors.push('displayOrder must be between 0 and 1000.');
    }
    return { valid: errors.length === 0, errors };
  }),
  (req, res) => {
    res.json({ valid: true, verifiedBy: req.user?.uid });
  }
);

// Server-side validation & admin gate for order & simulated payment status transitions
adminRouter.post(
  '/validate/order-status',
  requireAuth,
  requireAdmin,
  validateBody((body) => {
    const errors: string[] = [];
    if (typeof body.orderId !== 'string' || body.orderId.trim().length === 0) {
      errors.push('orderId is required.');
    }
    if (typeof body.status !== 'string' || !VALID_ORDER_STATUSES.has(body.status)) {
      errors.push('Invalid order status.');
    }
    if (
      body.paymentStatus !== undefined &&
      (typeof body.paymentStatus !== 'string' || !VALID_PAYMENT_STATUSES.has(body.paymentStatus))
    ) {
      errors.push('Invalid payment status.');
    }
    return { valid: errors.length === 0, errors };
  }),
  (req, res) => {
    res.json({ valid: true, verifiedBy: req.user?.uid });
  }
);

// Server-side validation & admin gate for user role changes (prevents self-demotion/self-promotion)
adminRouter.post(
  '/validate/role',
  requireAuth,
  requireAdmin,
  validateBody((body) => {
    const errors: string[] = [];
    if (typeof body.targetUid !== 'string' || body.targetUid.trim().length === 0) {
      errors.push('targetUid is required.');
    }
    if (typeof body.role !== 'string' || !VALID_ROLES.has(body.role)) {
      errors.push('role must be customer or admin.');
    }
    return { valid: errors.length === 0, errors };
  }),
  (req, res) => {
    const { targetUid, role } = req.body as { targetUid: string; role: string };
    if (targetUid === req.user?.uid && role !== 'admin') {
      res.status(400).json({ error: 'Administrators cannot revoke their own admin role.' });
      return;
    }
    res.json({ valid: true, verifiedBy: req.user?.uid });
  }
);

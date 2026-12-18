import { Router } from 'express';
import type {
  DeliveryMethod,
  PaymentMethod,
  ShippingDetails,
  SimulatedPaymentOutcome,
} from '../../src/types/book.ts';
import { requireAuth } from '../middleware/auth.ts';
import { validateBody } from '../middleware/validation.ts';
import {
  CheckoutError,
  getOrderDetailFromAdminSdk,
  getUserOrdersFromAdminSdk,
  processSecureCheckout,
  processSimulatedPaymentTransition,
  type CheckoutLineInput,
} from '../services/checkoutService.ts';
import { sendOrderCreatedNotification } from '../services/telegramBot.ts';
import { logger } from '../utils/logger.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const FORBIDDEN_CARD_FIELDS = [
  'cardNumber',
  'card_number',
  'pan',
  'cvc',
  'cvv',
  'cardCvc',
  'cardExpiry',
  'expiry',
];

export const ordersRouter = Router();

// POST /api/orders/checkout — Secure server-validated order & simulated payment creation
ordersRouter.post(
  '/checkout',
  requireAuth,
  validateBody((body) => {
    const errors: string[] = [];

    // Explicitly block real bank card details from ever being sent or processed
    for (const forbidden of FORBIDDEN_CARD_FIELDS) {
      if (body[forbidden] !== undefined) {
        errors.push(`Field "${forbidden}" is not accepted. BookVerse never collects bank card details.`);
      }
    }

    if (!Array.isArray(body.items) || body.items.length === 0 || body.items.length > 50) {
      errors.push('items must be a non-empty array of 1 to 50 items.');
    }

    const deliveryMethod = body.deliveryMethod;
    if (!['standard', 'express', 'pickup'].includes(String(deliveryMethod))) {
      errors.push('deliveryMethod must be standard, express, or pickup.');
    }

    const paymentMethod = body.paymentMethod;
    if (!['card', 'uzcard', 'cod'].includes(String(paymentMethod))) {
      errors.push('paymentMethod must be card, uzcard, or cod.');
    }

    if (
      body.simulatedOutcome !== undefined &&
      !['successful', 'pending', 'failed'].includes(String(body.simulatedOutcome))
    ) {
      errors.push('simulatedOutcome must be successful, pending, or failed.');
    }

    const shipping = body.shipping as Record<string, unknown> | undefined;
    if (!shipping || typeof shipping !== 'object' || Array.isArray(shipping)) {
      errors.push('shipping details are required.');
    } else {
      if (typeof shipping.fullName !== 'string' || shipping.fullName.trim().length < 2 || shipping.fullName.length > 140) {
        errors.push('shipping.fullName must be between 2 and 140 characters.');
      }
      if (typeof shipping.email !== 'string' || !EMAIL_REGEX.test(shipping.email.trim()) || shipping.email.length > 200) {
        errors.push('shipping.email must be a valid email address.');
      }
      if (typeof shipping.phone !== 'string' || shipping.phone.trim().length < 5 || shipping.phone.length > 40) {
        errors.push('shipping.phone must be between 5 and 40 characters.');
      }
      if (deliveryMethod !== 'pickup') {
        if (typeof shipping.country !== 'string' || shipping.country.trim().length < 2) {
          errors.push('shipping.country is required.');
        }
        if (typeof shipping.city !== 'string' || shipping.city.trim().length < 2) {
          errors.push('shipping.city is required.');
        }
        if (typeof shipping.address !== 'string' || shipping.address.trim().length < 4) {
          errors.push('shipping.address is required.');
        }
        if (typeof shipping.postalCode !== 'string' || shipping.postalCode.trim().length < 2) {
          errors.push('shipping.postalCode is required.');
        }
      }
    }

    return { valid: errors.length === 0, errors };
  }),
  async (req, res) => {
    try {
      const body = req.body as {
        items: CheckoutLineInput[];
        shipping: ShippingDetails;
        deliveryMethod: DeliveryMethod;
        paymentMethod: PaymentMethod;
        promoCode?: string;
        simulatedOutcome?: SimulatedPaymentOutcome;
        customerChatId?: string;
      };

      const result = await processSecureCheckout({
        userId: req.user!.uid,
        userEmail: req.user?.email,
        items: body.items,
        shipping: body.shipping,
        deliveryMethod: body.deliveryMethod,
        paymentMethod: body.paymentMethod,
        promoCode: typeof body.promoCode === 'string' ? body.promoCode : undefined,
        simulatedOutcome: body.simulatedOutcome,
      });

      // Notify linked Telegram chat / admin asynchronously when payment did not fail
      if (result.payment.status !== 'failed') {
        const itemCount = result.order.items.reduce((sum, i) => sum + i.quantity, 0);
        void sendOrderCreatedNotification({
          orderNumber: result.order.orderNumber,
          total: result.order.total,
          itemCount,
          userId: req.user!.uid,
          customerEmail: req.user?.email,
          customerChatId:
            typeof body.customerChatId === 'string' && /^\d{1,30}$/.test(body.customerChatId)
              ? body.customerChatId
              : undefined,
        }).catch(() => {});
      }

      res.status(201).json(result);
    } catch (err) {
      if (err instanceof CheckoutError) {
        res.status(err.statusCode).json({
          error: err.message,
          code: err.code,
          details: err.details,
        });
        return;
      }
      logger.error('orders-route', 'Unexpected checkout failure', { error: err });
      res.status(500).json({ error: 'Unable to process checkout right now. Please try again.' });
    }
  }
);

// POST /api/orders/:orderId/simulate-payment — Retry or settle a pending/failed simulated payment
ordersRouter.post(
  '/:orderId/simulate-payment',
  requireAuth,
  validateBody((body) => {
    const errors: string[] = [];
    if (!['successful', 'pending', 'failed'].includes(String(body.outcome))) {
      errors.push('outcome must be successful, pending, or failed.');
    }
    return { valid: errors.length === 0, errors };
  }),
  async (req, res) => {
    try {
      const { orderId } = req.params;
      const body = req.body as {
        outcome: SimulatedPaymentOutcome;
        itemsForValidation?: CheckoutLineInput[];
      };

      const result = await processSimulatedPaymentTransition({
        orderId,
        requesterUid: req.user!.uid,
        isAdmin: Boolean(req.user?.isAdmin),
        outcome: body.outcome,
        itemsForValidation: Array.isArray(body.itemsForValidation)
          ? body.itemsForValidation
          : undefined,
      });

      res.json(result);
    } catch (err) {
      if (err instanceof CheckoutError) {
        res.status(err.statusCode).json({
          error: err.message,
          code: err.code,
          details: err.details,
        });
        return;
      }
      logger.error('orders-route', 'Simulated payment transition failed', { error: err });
      res.status(500).json({ error: 'Unable to update simulated payment status.' });
    }
  }
);

// GET /api/orders/my — Authenticated user's own orders
ordersRouter.get('/my', requireAuth, async (req, res) => {
  try {
    const result = await getUserOrdersFromAdminSdk(req.user!.uid);
    res.json(result);
  } catch (err) {
    logger.error('orders-route', 'Failed to list user orders', { error: err });
    res.status(500).json({ error: 'Unable to load order history.' });
  }
});

// GET /api/orders/:orderId — Single order detail + orderItems + payment (strictly owner or admin)
ordersRouter.get('/:orderId', requireAuth, async (req, res) => {
  try {
    const result = await getOrderDetailFromAdminSdk(
      req.params.orderId,
      req.user!.uid,
      Boolean(req.user?.isAdmin)
    );
    res.json(result);
  } catch (err) {
    if (err instanceof CheckoutError) {
      res.status(err.statusCode).json({ error: err.message, code: err.code });
      return;
    }
    logger.error('orders-route', 'Failed to fetch order detail', { error: err });
    res.status(500).json({ error: 'Unable to fetch order details.' });
  }
});

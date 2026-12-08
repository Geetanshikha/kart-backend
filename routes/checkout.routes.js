const router = require('express').Router();
const { z } = require('zod');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { checkout, getOrders } = require('../controllers/checkout.controller');

const checkoutSchema = z.object({
  shipping_address: z.string().trim().min(10, 'Please enter a full address').max(500),
  payment_method: z.enum(['cod', 'upi', 'card']),
});

router.use(requireAuth);

/**
 * @openapi
 * /api/checkout:
 *   post:
 *     tags: [Checkout]
 *     summary: Place an order from the current cart
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [shipping_address, payment_method]
 *             properties:
 *               shipping_address: { type: string, example: "12 MI Road, Jaipur, Rajasthan 302001" }
 *               payment_method: { type: string, enum: [cod, upi, card] }
 *     responses:
 *       201: { description: Order placed }
 *       400: { description: Cart is empty / validation failed }
 *       409: { description: Not enough stock }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.post('/checkout', validate(checkoutSchema), checkout);

/**
 * @openapi
 * /api/orders:
 *   get:
 *     tags: [Checkout]
 *     summary: Get my past orders
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: List of orders with items }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.get('/orders', getOrders);

module.exports = router;
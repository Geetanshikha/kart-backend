const router = require('express').Router();
const { z } = require('zod');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const c = require('../controllers/cart.controller');

const qty = z.number().int().min(1).max(10);
const addSchema = z.object({ product_id: z.number().int().positive(), quantity: qty.default(1) });
const updateSchema = z.object({ quantity: qty });

router.use(requireAuth);

/**
 * @openapi
 * /api/cart:
 *   get:
 *     tags: [Cart]
 *     summary: Get my cart
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Cart with subtotal
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Cart' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Cart]
 *     summary: Add a product to the cart
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [product_id]
 *             properties:
 *               product_id: { type: integer, example: 1 }
 *               quantity: { type: integer, example: 1, minimum: 1, maximum: 10 }
 *     responses:
 *       201:
 *         description: Updated cart
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Cart' }
 *       404: { description: Product not found }
 *   delete:
 *     tags: [Cart]
 *     summary: Empty the cart
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Empty cart
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Cart' }
 */
router.get('/', c.getCart);
router.post('/', validate(addSchema), c.addToCart);
router.delete('/', c.clearCart);

/**
 * @openapi
 * /api/cart/{productId}:
 *   patch:
 *     tags: [Cart]
 *     summary: Set the quantity of a cart item
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: productId, required: true, schema: { type: integer } }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [quantity]
 *             properties:
 *               quantity: { type: integer, example: 2, minimum: 1, maximum: 10 }
 *     responses:
 *       200:
 *         description: Updated cart
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Cart' }
 *       404: { description: Item not in cart }
 *   delete:
 *     tags: [Cart]
 *     summary: Remove one item from the cart
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: productId, required: true, schema: { type: integer } }
 *     responses:
 *       200:
 *         description: Updated cart
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Cart' }
 */
router.patch('/:productId', validate(updateSchema), c.updateQuantity);
router.delete('/:productId', c.removeItem);

module.exports = router;
const router = require('express').Router();
const { z } = require('zod');
const validate = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const c = require('../controllers/favorites.controller');

router.use(requireAuth);

/**
 * @openapi
 * /api/favorites:
 *   get:
 *     tags: [Favorites]
 *     summary: Get all favourite products
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Favourite products
 *         content:
 *           application/json:
 *             schema: { type: array, items: { $ref: '#/components/schemas/Product' } }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *   post:
 *     tags: [Favorites]
 *     summary: Add a product to favourites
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
 *     responses:
 *       201: { description: Added }
 *       404: { description: Product not found }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.get('/', c.getFavorites);
router.post('/', validate(z.object({ product_id: z.number().int().positive() })), c.addFavorite);

/**
 * @openapi
 * /api/favorites/{productId}:
 *   delete:
 *     tags: [Favorites]
 *     summary: Remove a product from favourites
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: productId, required: true, schema: { type: integer } }
 *     responses:
 *       200: { description: Removed }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 */
router.delete('/:productId', c.removeFavorite);

module.exports = router;
const router = require('express').Router();
const { optionalAuth } = require('../middleware/auth');
const { getProducts, getProductById } = require('../controllers/products.controller');

/**
 * @openapi
 * /api/products:
 *   get:
 *     tags: [Products]
 *     summary: List products grouped by category and subcategory
 *     description: page and limit apply to each category. Send a token to also get `is_favorite` per product.
 *     security: [{}, { bearerAuth: [] }]
 *     parameters:
 *       - { in: query, name: search, schema: { type: string } }
 *       - { in: query, name: category, schema: { type: string } }
 *       - { in: query, name: subCategory, schema: { type: string } }
 *       - { in: query, name: page, schema: { type: integer, default: 1 } }
 *       - { in: query, name: limit, schema: { type: integer, default: 20, maximum: 100 } }
 *     responses:
 *       200:
 *         description: Grouped products
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 page: { type: integer }
 *                 limit: { type: integer }
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       category: { type: string }
 *                       subcategories:
 *                         type: array
 *                         items:
 *                           type: object
 *                           properties:
 *                             subcategory: { type: string }
 *                             products:
 *                               type: array
 *                               items: { $ref: '#/components/schemas/Product' }
 */
router.get('/', optionalAuth, getProducts);

/**
 * @openapi
 * /api/products/{id}:
 *   get:
 *     tags: [Products]
 *     summary: Get one product's details
 *     security: [{}, { bearerAuth: [] }]
 *     parameters:
 *       - { in: path, name: id, required: true, schema: { type: integer } }
 *     responses:
 *       200:
 *         description: Product
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/Product' }
 *       404: { description: Product not found }
 */
router.get('/:id', optionalAuth, getProductById);

module.exports = router;
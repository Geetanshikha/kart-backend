const router = require('express').Router();
const { requireAuth } = require('../middleware/auth');
const { me } = require('../controllers/auth.controller');

/**
 * @openapi
 * /api/profile:
 *   get:
 *     tags: [Auth]
 *     summary: Get the logged-in user's profile
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Current user's profile
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/User' }
 *       401: { $ref: '#/components/responses/Unauthorized' }
 *       404: { description: User not found }
 */
router.get('/', requireAuth, me);

module.exports = router;

const pool = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const parseId = require('../utils/ParseId');

exports.getProducts = asyncHandler(async (req, res) => {
  const { search, category } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

  const params = [req.user?.id ?? null]; // $1 = user id (null for guests)
  const where = [];

  if (search) {
    params.push(`%${search}%`);
    where.push(`p.name ILIKE $${params.length}`);
  }
  if (category) {
    params.push(category);
    where.push(`p.category = $${params.length}`);
  }
  params.push(limit, (page - 1) * limit);

  const { rows } = await pool.query(
    `SELECT p.*, (f.product_id IS NOT NULL) AS is_favorite
     FROM products p
     LEFT JOIN favorites f ON f.product_id = p.id AND f.user_id = $1
     ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ORDER BY p.id
     LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  res.json({ page, limit, data: rows });
});

exports.getProductById = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const { rows } = await pool.query(
    `SELECT p.*, (f.product_id IS NOT NULL) AS is_favorite
     FROM products p
     LEFT JOIN favorites f ON f.product_id = p.id AND f.user_id = $2
     WHERE p.id = $1`,
    [id, req.user?.id ?? null]
  );
  if (!rows[0]) throw new AppError(404, 'Product not found');
  res.json(rows[0]);
});
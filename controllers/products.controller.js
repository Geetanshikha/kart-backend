const pool = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const parseId = require('../utils/ParseId');

function groupByCategory(rows) {
  const categories = new Map();

  for (const row of rows) {
    const sub = row.subcategory ?? 'Other';

    if (!categories.has(row.category)) categories.set(row.category, new Map());
    const subs = categories.get(row.category);

    if (!subs.has(sub)) subs.set(sub, []);
    subs.get(sub).push(row);
  }

  return [...categories].map(([category, subs]) => ({
    category,
    subcategories: [...subs].map(([subcategory, products]) => ({ subcategory, products })),
  }));
}

exports.getProducts = asyncHandler(async (req, res) => {
  const { search, category, subCategory } = req.query;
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
  if (subCategory) {
    params.push(subCategory);
    where.push(`p.subcategory = $${params.length}`);
  }

  const start = (page - 1) * limit;
  params.push(start, start + limit);

  const { rows } = await pool.query(
    `SELECT * FROM (
       SELECT p.*, (f.product_id IS NOT NULL) AS is_favorite,
              ROW_NUMBER() OVER (PARTITION BY p.category ORDER BY p.id) AS rn
       FROM products p
       LEFT JOIN favorites f ON f.product_id = p.id AND f.user_id = $1
       ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
     ) AS ranked
     WHERE rn > $${params.length - 1} AND rn <= $${params.length}
     ORDER BY id`,
    params
  );

  const products = rows.map(({ rn, ...product }) => product);

  res.json({ page, limit, data: groupByCategory(products) });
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

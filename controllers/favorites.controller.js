const pool = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const parseId = require('../utils/ParseId');

exports.getFavorites = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT p.*, true AS is_favorite
     FROM favorites f
     JOIN products p ON p.id = f.product_id
     WHERE f.user_id = $1
     ORDER BY f.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});

exports.addFavorite = asyncHandler(async (req, res) => {
  try {
    await pool.query(
      `INSERT INTO favorites (user_id, product_id) VALUES ($1, $2)
       ON CONFLICT DO NOTHING`, // adding twice is harmless
      [req.user.id, req.body.product_id]
    );
    res.status(201).json({ message: 'Added to favorites' });
  } catch (err) {
    if (err.code === '23503') throw new AppError(404, 'Product not found');
    throw err;
  }
});

exports.removeFavorite = asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM favorites WHERE user_id = $1 AND product_id = $2', [
    req.user.id,
    parseId(req.params.productId),
  ]);
  res.json({ message: 'Removed from favorites' });
});
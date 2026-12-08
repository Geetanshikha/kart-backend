const pool = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const parseId = require('../utils/ParseId');

async function fetchCart(userId) {
  const { rows } = await pool.query(
    `SELECT p.id AS product_id, p.name, p.price, c.quantity,
          (p.price * c.quantity) AS line_total
   FROM cart_items c
   JOIN products p ON p.id = c.product_id
   WHERE c.user_id = $1
   ORDER BY c.created_at DESC`,
    [userId]
  );
  const cents = rows.reduce((sum, r) => sum + Math.round(Number(r.line_total) * 100), 0);
  return {
    items: rows,
    item_count: rows.reduce((sum, r) => sum + r.quantity, 0),
    subtotal: cents / 100,
  };
}

exports.getCart = asyncHandler(async (req, res) => {
  res.json(await fetchCart(req.user.id));
});

// Adds to the existing quantity if the product is already in the cart
exports.addToCart = asyncHandler(async (req, res) => {
  const { product_id, quantity } = req.body;
  try {
    await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, product_id)
       DO UPDATE SET quantity = LEAST(cart_items.quantity + EXCLUDED.quantity, 10)`,
      [req.user.id, product_id, quantity]
    );
  } catch (err) {
    if (err.code === '23503') throw new AppError(404, 'Product not found');
    throw err;
  }
  res.status(201).json(await fetchCart(req.user.id));
});

// Sets an exact quantity (for the +/- selector in the cart screen)
exports.updateQuantity = asyncHandler(async (req, res) => {
  const { rowCount } = await pool.query(
    'UPDATE cart_items SET quantity = $3 WHERE user_id = $1 AND product_id = $2',
    [req.user.id, parseId(req.params.productId), req.body.quantity]
  );
  if (!rowCount) throw new AppError(404, 'Item not in cart');
  res.json(await fetchCart(req.user.id));
});

exports.removeItem = asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2', [
    req.user.id,
    parseId(req.params.productId),
  ]);
  res.json(await fetchCart(req.user.id));
});

exports.clearCart = asyncHandler(async (req, res) => {
  await pool.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
  res.json(await fetchCart(req.user.id));
});
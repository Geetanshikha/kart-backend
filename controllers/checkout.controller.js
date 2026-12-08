const pool = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

exports.checkout = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { shipping_address, payment_method } = req.body;
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const { rows: items } = await client.query(
      `SELECT c.product_id, c.quantity, p.name, p.price, p.stock
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1
       ORDER BY p.id
       FOR UPDATE OF p`,
      [userId]
    );

    if (!items.length) throw new AppError(400, 'Your cart is empty');

    const short = items.filter((i) => i.stock < i.quantity);
    if (short.length) {
      throw new AppError(409, `Not enough stock for: ${short.map((i) => i.name).join(', ')}`);
    }

    const totalCents = items.reduce((s, i) => s + Math.round(Number(i.price) * 100) * i.quantity, 0);

    const { rows: [order] } = await client.query(
      `INSERT INTO orders (user_id, total, shipping_address, payment_method)
       VALUES ($1, $2, $3, $4)
       RETURNING id, total, status, shipping_address, payment_method, created_at`,
      [userId, totalCents / 100, shipping_address, payment_method]
    );

    for (const i of items) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, name, price, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [order.id, i.product_id, i.name, i.price, i.quantity]
      );
      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [
        i.quantity,
        i.product_id,
      ]);
    }

    await client.query('DELETE FROM cart_items WHERE user_id = $1', [userId]);
    await client.query('COMMIT');

    res.status(201).json({
      message: 'Order placed successfully',
      order: {
        ...order,
        items: items.map((i) => ({
          product_id: i.product_id, name: i.name, price: i.price, quantity: i.quantity,
        })),
      },
    });
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
});

exports.getOrders = asyncHandler(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT o.id, o.total, o.status, o.shipping_address, o.payment_method, o.created_at,
            json_agg(json_build_object(
              'product_id', oi.product_id, 'name', oi.name,
              'price', oi.price, 'quantity', oi.quantity
            )) AS items
     FROM orders o
     JOIN order_items oi ON oi.order_id = o.id
     WHERE o.user_id = $1
     GROUP BY o.id
     ORDER BY o.created_at DESC`,
    [req.user.id]
  );
  res.json(rows);
});
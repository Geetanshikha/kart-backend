CREATE TABLE IF NOT EXISTS users (
  id            SERIAL PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  email         VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Extra product columns (safe if they already exist)
ALTER TABLE products ADD COLUMN IF NOT EXISTS category    VARCHAR(50);
ALTER TABLE products ADD COLUMN IF NOT EXISTS subcategory VARCHAR(50);
ALTER TABLE products ADD COLUMN IF NOT EXISTS image_url   TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE products ADD COLUMN IF NOT EXISTS stock       INT NOT NULL DEFAULT 100;

CREATE TABLE IF NOT EXISTS favorites (
  user_id    INT NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS cart_items (
  user_id    INT NOT NULL REFERENCES users(id)    ON DELETE CASCADE,
  product_id INT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity   INT NOT NULL CHECK (quantity > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, product_id)
);

CREATE TABLE IF NOT EXISTS orders (
  id               SERIAL PRIMARY KEY,
  user_id          INT NOT NULL REFERENCES users(id),
  total            NUMERIC(10,2) NOT NULL,
  status           VARCHAR(20) NOT NULL DEFAULT 'placed',
  shipping_address TEXT NOT NULL,
  payment_method   VARCHAR(20) NOT NULL,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Snapshot name/price so old orders don't change if a product is edited later
CREATE TABLE IF NOT EXISTS order_items (
  id         SERIAL PRIMARY KEY,
  order_id   INT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id INT REFERENCES products(id) ON DELETE SET NULL,
  name       VARCHAR(255) NOT NULL,
  price      NUMERIC(10,2) NOT NULL,
  quantity   INT NOT NULL CHECK (quantity > 0)
);

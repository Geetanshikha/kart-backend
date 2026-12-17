const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');

const PORT = Number(process.env.PORT) || 3000;

module.exports = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Kart Shopping API',
      version: '1.0.0',
      description: `
REST API for the shopping app: authentication, products, favourites, cart and checkout.

### Getting started
1. Create an account with **POST /api/auth/signup** (or log in).
2. Copy the \`token\` from the response.
3. Click **Authorize** and paste the token. Swagger adds \`Bearer\` for you.
4. Try the protected endpoints (favourites, cart, checkout).

### Notes
- Prices are returned as strings, e.g. \`"2499.00"\`.
- Protected routes return \`401\` if the token is missing or expired.
`,
      contact: {
        name: 'API Support',
        email: 'support@example.com',
      },
    },
    servers: [{ url: process.env.BASE_URL || `http://localhost:${PORT}` }],
    tags: [
      { name: 'Auth' },
      { name: 'Products' },
      { name: 'Favorites' },
      { name: 'Cart' },
      { name: 'Checkout' },
      { name: 'System' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      responses: {
        Unauthorized: {
          description: 'Missing or invalid token',
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/Error' },
            },
          },
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            message: {
              type: 'string',
              example: 'Something went wrong',
            },
          },
        },
        User: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Kanvi' },
            email: { type: 'string', example: 'kanvi@example.com' },
          },
        },
        AuthResponse: {
          type: 'object',
          properties: {
            user: { $ref: '#/components/schemas/User' },
            token: { type: 'string' },
          },
        },
        Product: {
          type: 'object',
          properties: {
            id: { type: 'integer', example: 1 },
            name: { type: 'string', example: 'Linen Overshirt' },
            price: { type: 'string', example: '2499.00' },
            category: { type: 'string', example: 'Fashion' },
            subcategory: { type: 'string', example: 'Shirts' },
            description: { type: 'string' },
            stock: { type: 'integer', example: 50 },
            is_favorite: { type: 'boolean', example: false },
          },
        },
        CartItem: {
          type: 'object',
          properties: {
            product_id: { type: 'integer' },
            name: { type: 'string' },
            price: { type: 'string', example: '2499.00' },
            quantity: { type: 'integer', example: 2 },
            line_total: { type: 'string', example: '4998.00' },
          },
        },
        Cart: {
          type: 'object',
          properties: {
            items: {
              type: 'array',
              items: { $ref: '#/components/schemas/CartItem' },
            },
            item_count: { type: 'integer' },
            subtotal: { type: 'number', example: 4998 },
          },
        },
      },
    },
  },
  apis: [
    path.join(__dirname, '../routes/*.js').replace(/\\/g, '/'),
    path.join(__dirname, '../server.js').replace(/\\/g, '/'),
  ],
});

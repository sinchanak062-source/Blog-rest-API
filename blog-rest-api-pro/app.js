// Express application setup (separate from server.js so it can be tested).
const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./docs/swagger');
const authRoutes = require('./routes/authRoutes');
const postRoutes = require('./routes/postRoutes');
const logger = require('./middleware/logger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(express.json());
app.use(logger);

app.get('/', (req, res) => {
  res.json({
    message: 'Blog REST API is running',
    docs: '/api-docs',
    endpoints: {
      'POST /auth/register': 'Register a user',
      'POST /auth/login': 'Login and get a JWT token',
      'POST /posts': 'Create a post (auth required)',
      'GET /posts': 'Get all posts (?search=&category=&author=&page=&limit=&sort=)',
      'GET /posts/:id': 'Get a single post',
      'PUT /posts/:id': 'Update a post (auth required, owner only)',
      'DELETE /posts/:id': 'Delete a post (auth required, owner only)'
    }
  });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/auth', authRoutes);
app.use('/posts', postRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;

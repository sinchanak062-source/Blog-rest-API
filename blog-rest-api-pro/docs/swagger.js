// OpenAPI 3 specification served at /api-docs
const postBody = {
  type: 'object',
  properties: {
    title: { type: 'string', example: 'My First Post' },
    content: { type: 'string', example: 'This is the content of my first blog post.' },
    author: { type: 'string', example: 'Yashmitha', description: 'Optional on create; defaults to the logged-in user' },
    category: { type: 'string', example: 'Tech' }
  }
};
const err = (d) => ({ description: d, content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } });
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'integer', minimum: 1 } };
const secured = [{ bearerAuth: [] }];

module.exports = {
  openapi: '3.0.0',
  info: { title: 'Blog REST API', version: '2.0.0', description: 'CRUD blog API with JWT authentication, search and pagination.' },
  servers: [{ url: '/' }],
  tags: [{ name: 'Auth' }, { name: 'Posts' }],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: { type: 'object', properties: { success: { type: 'boolean', example: false }, message: { type: 'string' }, errors: { type: 'array', items: { type: 'string' } } } },
      Post: {
        type: 'object',
        properties: {
          id: { type: 'integer' }, title: { type: 'string' }, content: { type: 'string' },
          author: { type: 'string' }, category: { type: 'string' },
          createdDate: { type: 'string', format: 'date-time' }, updatedDate: { type: 'string', format: 'date-time' }
        }
      }
    }
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'], summary: 'Register a new user',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['name', 'email', 'password'], properties: { name: { type: 'string', example: 'Yashmitha' }, email: { type: 'string', example: 'yash@example.com' }, password: { type: 'string', example: 'secret123' } } } } } },
        responses: { 201: { description: 'Registered; returns a JWT token' }, 400: err('Validation failed'), 409: err('Email already registered') }
      }
    },
    '/auth/login': {
      post: {
        tags: ['Auth'], summary: 'Login and receive a JWT token',
        requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['email', 'password'], properties: { email: { type: 'string', example: 'yash@example.com' }, password: { type: 'string', example: 'secret123' } } } } } },
        responses: { 200: { description: 'Login successful; returns a JWT token' }, 400: err('Validation failed'), 401: err('Invalid credentials') }
      }
    },
    '/posts': {
      get: {
        tags: ['Posts'], summary: 'Get all posts (search, filter, sort, paginate)',
        parameters: [
          { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Matches title or content' },
          { name: 'category', in: 'query', schema: { type: 'string' } },
          { name: 'author', in: 'query', schema: { type: 'string' } },
          { name: 'sort', in: 'query', schema: { type: 'string', enum: ['asc', 'desc'], default: 'desc' } },
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'limit', in: 'query', schema: { type: 'integer', default: 10, maximum: 100 } }
        ],
        responses: { 200: { description: 'List of posts with pagination info' } }
      },
      post: {
        tags: ['Posts'], summary: 'Create a post', security: secured,
        requestBody: { required: true, content: { 'application/json': { schema: postBody } } },
        responses: { 201: { description: 'Post created' }, 400: err('Validation failed'), 401: err('Not authenticated') }
      }
    },
    '/posts/{id}': {
      get: { tags: ['Posts'], summary: 'Get a post by id', parameters: [idParam], responses: { 200: { description: 'The post' }, 400: err('Invalid id'), 404: err('Not found') } },
      put: {
        tags: ['Posts'], summary: 'Update a post (owner only)', security: secured, parameters: [idParam],
        requestBody: { required: true, content: { 'application/json': { schema: postBody } } },
        responses: { 200: { description: 'Post updated' }, 400: err('Validation failed'), 401: err('Not authenticated'), 403: err('Not the owner'), 404: err('Not found') }
      },
      delete: {
        tags: ['Posts'], summary: 'Delete a post (owner only)', security: secured, parameters: [idParam],
        responses: { 200: { description: 'Post deleted' }, 401: err('Not authenticated'), 403: err('Not the owner'), 404: err('Not found') }
      }
    }
  }
};

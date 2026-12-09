# Blog REST API (Pro)

A RESTful Blog API built with **Node.js** and **Express.js** with full CRUD, **JWT authentication**, **Swagger documentation**, **search / filter / pagination**, validation and centralized error handling. Data is stored in JSON files, so no database setup is needed.

## Project Overview

Created for **Web Development – Week 06 Minor Project (Blog REST API with CRUD Operations)**.

- Create, read, update and delete blog posts
- Register / login with JWT (passwords hashed with bcrypt)
- Anyone can read posts; only logged-in users can create, and only the owner can edit or delete their posts
- Search, filter, sort and paginate posts
- Interactive API docs at `/api-docs` (Swagger UI)
- Input validation, meaningful errors, correct HTTP status codes
- Automated tests (22 checks)

## Technologies Used

Node.js 18+, Express.js 4, jsonwebtoken, bcryptjs, dotenv, swagger-ui-express, JSON file storage (`fs`).

## Project Structure

```
blog-rest-api-pro/
├── app.js / server.js      # app setup and entry point
├── routes/                 # postRoutes.js, authRoutes.js
├── controllers/            # postController.js, authController.js
├── middleware/             # auth (JWT), validation, logger, errorHandler
├── models/                 # postModel.js, userModel.js (JSON file data layer)
├── data/                   # posts.json (3 sample posts), users.json
├── docs/swagger.js         # OpenAPI specification
├── tests/smoke.test.js     # automated endpoint tests
├── postman/                # importable Postman collection
├── .env                    # PORT, JWT_SECRET, JWT_EXPIRES_IN
└── package.json
```

## Installation Steps

```bash
cd blog-rest-api-pro
npm install      # skip if node_modules is already included
npm start
```

- API: http://localhost:3000
- Swagger docs: http://localhost:3000/api-docs

Edit `.env` to change the port or set your own `JWT_SECRET` (required for any real deployment).

## API Endpoints

### Auth
| Method | Endpoint | Description | Success |
|--------|----------|-------------|---------|
| POST | `/auth/register` | Register (`name`, `email`, `password`), returns token | 201 |
| POST | `/auth/login` | Login (`email`, `password`), returns token | 200 |

### Posts
| Method | Endpoint | Auth | Description | Success |
|--------|----------|------|-------------|---------|
| POST | `/posts` | Required | Create a post | 201 |
| GET | `/posts` | Public | Get all posts | 200 |
| GET | `/posts/:id` | Public | Get one post | 200 |
| PUT | `/posts/:id` | Owner | Update a post | 200 |
| DELETE | `/posts/:id` | Owner | Delete a post | 200 |

Send the token as: `Authorization: Bearer <token>`

### Post fields

| Field | Rule |
|-------|------|
| title | 3–150 chars, required on create |
| content | 10–10000 chars, required on create |
| category | 2–50 chars, required on create |
| author | 2–100 chars, optional on create (defaults to the logged-in user's name) |
| createdDate | set automatically |

`PUT` accepts any of `title`, `content`, `author`, `category` (at least one).
The 3 sample posts have no owner, so any logged-in user can edit them.

### Query parameters for `GET /posts`

`?search=node&category=Backend&author=Yashmitha&sort=asc&page=1&limit=5`

### Status codes

`200` OK · `201` Created · `400` Validation error / invalid id / bad JSON · `401` Missing or invalid token · `403` Not the owner · `404` Not found · `409` Email already registered · `500` Server error

## Testing Instructions

**Automated:** `npm test`

**Swagger UI:** open `/api-docs`, call `/auth/register`, copy the token, click **Authorize**, paste the token, then try the post endpoints.

**Postman:** import `postman/Blog-API.postman_collection.json`. Run *Register* or *Login* first, since the token is saved automatically, then run the other requests.

**Thunder Client / Insomnia / curl:**
```bash
curl -X POST localhost:3000/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Yash","email":"yash@example.com","password":"secret123"}'

curl -X POST localhost:3000/posts -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"title":"Hello World","content":"My first post content","category":"General"}'

curl "localhost:3000/posts?search=hello&page=1&limit=5"
```

## Author

Yashmitha B K

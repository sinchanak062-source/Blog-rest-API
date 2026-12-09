// Reading is public; creating, updating and deleting require a JWT.
const express = require('express');
const controller = require('../controllers/postController');
const { validateId, validateCreate, validateUpdate } = require('../middleware/validatePost');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, validateCreate, controller.createPost);
router.get('/', controller.getAllPosts);
router.get('/:id', validateId, controller.getPostById);
router.put('/:id', authenticate, validateId, validateUpdate, controller.updatePost);
router.delete('/:id', authenticate, validateId, controller.deletePost);

module.exports = router;

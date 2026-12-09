// Request handlers: they read the request, call the model, and send the response.
const Post = require('../models/postModel');

// Posts without an owner (the seed posts) can be changed by any logged-in user.
const isOwner = (post, user) => post.userId == null || post.userId === user.id;

// POST /posts
exports.createPost = (req, res) => {
  const { title, content, author, category } = req.body;
  const post = Post.create({
    title: title.trim(),
    content: content.trim(),
    author: (author ? author.trim() : req.user.name),
    category: category.trim(),
    userId: req.user.id
  });
  res.status(201).json({ success: true, message: 'Post created successfully', data: post });
};

// GET /posts?search=&category=&author=&page=&limit=&sort=
exports.getAllPosts = (req, res) => {
  const { search, category, author, sort = 'desc' } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

  let posts = Post.findAll();

  // Filtering (case-insensitive)
  if (category) posts = posts.filter(p => p.category.toLowerCase() === category.toLowerCase());
  if (author) posts = posts.filter(p => p.author.toLowerCase() === author.toLowerCase());
  if (search) {
    const q = search.toLowerCase();
    posts = posts.filter(p =>
      p.title.toLowerCase().includes(q) || p.content.toLowerCase().includes(q));
  }

  // Sorting by created date
  posts.sort((a, b) => {
    const diff = new Date(a.createdDate) - new Date(b.createdDate);
    return sort === 'asc' ? diff : -diff;
  });

  // Pagination
  const total = posts.length;
  const totalPages = Math.max(Math.ceil(total / limit), 1);
  const data = posts.slice((page - 1) * limit, page * limit);

  res.status(200).json({
    success: true,
    count: data.length,
    pagination: { total, page, limit, totalPages },
    data
  });
};

// GET /posts/:id
exports.getPostById = (req, res) => {
  const post = Post.findById(req.postId);
  if (!post) {
    return res.status(404).json({ success: false, message: `Post with id ${req.postId} not found` });
  }
  res.status(200).json({ success: true, data: post });
};

// PUT /posts/:id
exports.updatePost = (req, res) => {
  const existing = Post.findById(req.postId);
  if (!existing) {
    return res.status(404).json({ success: false, message: `Post with id ${req.postId} not found` });
  }
  if (!isOwner(existing, req.user)) {
    return res.status(403).json({ success: false, message: 'You can only edit your own posts' });
  }
  const updates = {};
  ['title', 'content', 'author', 'category'].forEach(field => {
    if (req.body[field] !== undefined) updates[field] = req.body[field].trim();
  });

  const updated = Post.update(req.postId, updates);
  if (!updated) {
    return res.status(404).json({ success: false, message: `Post with id ${req.postId} not found` });
  }
  res.status(200).json({ success: true, message: 'Post updated successfully', data: updated });
};

// DELETE /posts/:id
exports.deletePost = (req, res) => {
  const existing = Post.findById(req.postId);
  if (!existing) {
    return res.status(404).json({ success: false, message: `Post with id ${req.postId} not found` });
  }
  if (!isOwner(existing, req.user)) {
    return res.status(403).json({ success: false, message: 'You can only delete your own posts' });
  }
  const deleted = Post.remove(req.postId);
  if (!deleted) {
    return res.status(404).json({ success: false, message: `Post with id ${req.postId} not found` });
  }
  res.status(200).json({ success: true, message: 'Post deleted successfully', data: deleted });
};

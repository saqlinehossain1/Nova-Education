const express = require('express');
const router = express.Router();
const { getPosts, createPost, likePost, addComment, deletePost } = require('../controllers/forumController');
const { protect } = require('../middleware/authMiddleware');

// Optional auth helper middleware for GET posts
const optionalProtect = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return protect(req, res, next);
  }
  next();
};

router.route('/posts')
  .get(optionalProtect, getPosts)
  .post(protect, createPost);

router.route('/posts/:id')
  .delete(protect, deletePost);

router.route('/posts/:id/like')
  .put(protect, likePost);

router.route('/posts/:id/comment')
  .post(protect, addComment);

module.exports = router;

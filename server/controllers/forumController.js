const ForumPost = require('../models/ForumPost');

// @desc    Get all forum posts for a specific audience (student / teacher)
// @route   GET /api/forum/posts
// @access  Private
const getPosts = async (req, res) => {
  try {
    const { audience } = req.query; // 'student' or 'teacher'

    if (!audience) {
      return res.status(400).json({ message: 'Missing audience query parameter' });
    }

    // Authorization: only teachers and admins can view teacher forum
    if (audience === 'teacher') {
      if (!req.user || req.user.role === 'student') {
        return res.status(403).json({ message: 'Forbidden: Access restricted to teachers/admins' });
      }
    }

    const posts = await ForumPost.find({ audience })
      .populate('author', 'name email role')
      .populate('comments.author', 'name email role')
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error fetching posts' });
  }
};

// @desc    Create a new forum post
// @route   POST /api/forum/posts
// @access  Private
const createPost = async (req, res) => {
  try {
    const { title, content, audience, tags, image } = req.body;

    if (!title || !content || !audience) {
      return res.status(400).json({ message: 'Please add all required fields' });
    }

    // Authorization: only teachers and admins can create teacher forum posts
    if (audience === 'teacher' && req.user.role === 'student') {
      return res.status(403).json({ message: 'Forbidden: Students cannot post to the Teacher Forum' });
    }

    const post = await ForumPost.create({
      title,
      content,
      audience,
      tags: tags || [],
      image,
      author: req.user.id
    });

    const populatedPost = await ForumPost.findById(post._id).populate('author', 'name email role');

    res.status(201).json(populatedPost);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error creating post' });
  }
};

// @desc    Toggle like status on a post
// @route   PUT /api/forum/posts/:id/like
// @access  Private
const likePost = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check if user has already liked
    const hasLiked = post.likes.includes(req.user.id);

    if (hasLiked) {
      // Unlike
      post.likes = post.likes.filter((userId) => userId.toString() !== req.user.id);
    } else {
      // Like
      post.likes.push(req.user.id);
    }

    await post.save();
    res.json({ likesCount: post.likes.length, hasLiked: !hasLiked });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error liking post' });
  }
};

// @desc    Add a comment to a post
// @route   POST /api/forum/posts/:id/comment
// @access  Private
const addComment = async (req, res) => {
  try {
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ message: 'Comment content is required' });
    }

    const post = await ForumPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Authorization check for teacher audience comments
    if (post.audience === 'teacher' && req.user.role === 'student') {
      return res.status(403).json({ message: 'Forbidden' });
    }

    const newComment = {
      author: req.user.id,
      content,
      createdAt: new Date()
    };

    post.comments.push(newComment);
    await post.save();

    const updatedPost = await ForumPost.findById(post._id)
      .populate('author', 'name email role')
      .populate('comments.author', 'name email role');

    res.json(updatedPost.comments);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error adding comment' });
  }
};

// @desc    Delete a post
// @route   DELETE /api/forum/posts/:id
// @access  Private
const deletePost = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    // Check post ownership or permission (Author, Teacher, or Admin)
    const isAuthor = post.author.toString() === req.user.id;
    const isStaff = req.user.role === 'admin' || req.user.role === 'teacher';

    if (!isAuthor && !isStaff) {
      return res.status(403).json({ message: 'Not authorized to delete this post' });
    }

    await ForumPost.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error deleting post' });
  }
};

module.exports = {
  getPosts,
  createPost,
  likePost,
  addComment,
  deletePost
};

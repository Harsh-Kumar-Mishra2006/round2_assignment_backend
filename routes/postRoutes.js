// routes/postRoutes.js
const express = require('express');
const router = express.Router();
const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  likePost,
  generateTitlesAndTags,
  spellCheckPost,
  summarizePost
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');

// Import the new rate limiters
const { aiRateLimiter, checkContentLength } = require('../middleware/aiRateLimiter');

// --- AI ROUTES (Protected by Auth, Rate Limiter, and Length Checker)
router.post('/ai/titles-tags', protect, aiRateLimiter, checkContentLength, generateTitlesAndTags);
router.post('/ai/spellcheck', protect, aiRateLimiter, checkContentLength, spellCheckPost);
router.post('/:id/summarize', protect, aiRateLimiter, summarizePost);
// ----------------------------------------------------------------------

router.route('/')
  .get(getPosts)
  .post(protect, createPost);

router.route('/:id')
  .get(getPostById)
  .put(protect, updatePost)
  .delete(protect, deletePost);

router.put('/:id/like', protect, likePost);

module.exports = router;
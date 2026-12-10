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

// --- AI ROUTES (Must go BEFORE /:id routes) ---
router.post('/ai/titles-tags', protect, generateTitlesAndTags);
router.post('/ai/spellcheck', protect, spellCheckPost);
router.post('/:id/summarize', protect, summarizePost);
// ------------------------------------------------

router.route('/')
  .get(getPosts)
  .post(protect, createPost);

router.route('/:id')
  .get(getPostById)
  .put(protect, updatePost)
  .delete(protect, deletePost);

router.put('/:id/like', protect, likePost);

module.exports = router;
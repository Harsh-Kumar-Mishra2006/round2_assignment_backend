//controllers/postController.js
const Post = require('../models/Post');
const aiService = require('../services/aiService'); 

const getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'name email')
      .populate('likes', 'name')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: posts.length,
      data: posts
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

const getPostById = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('author', 'name email')
      .populate('likes', 'name')
      .populate({
        path: 'comments',
        populate: { path: 'user', select: 'name' }
      });
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

const createPost = async (req, res) => {
  try {
    const { title, content } = req.body;
    
    const post = await Post.create({
      title,
      content,
      author: req.user.id
    });
    
    const populatedPost = await Post.findById(post._id)
      .populate('author', 'name email');
    
    res.status(201).json({
      success: true,
      data: populatedPost
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

const updatePost = async (req, res) => {
  try {
    let post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    if (post.author.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this post'
      });
    }
    
    post = await Post.findByIdAndUpdate(
      req.params.id,
      { title: req.body.title, content: req.body.content },
      { new: true, runValidators: true }
    ).populate('author', 'name email');
    
    res.json({
      success: true,
      data: post
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    if (post.author.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to delete this post'
      });
    }
    
    await post.deleteOne();
    
    res.json({
      success: true,
      message: 'Post deleted successfully'
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    // Checking if already liked
    if (post.likes.includes(req.user.id)) {
      // Unlike
      post.likes = post.likes.filter(like => like.toString() !== req.user.id);
      await post.save();
      return res.json({
        success: true,
        message: 'Post unliked',
        likes: post.likes
      });
    } else {
      // Like
      post.likes.push(req.user.id);
      await post.save();
      return res.json({
        success: true,
        message: 'Post liked',
        likes: post.likes
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server Error',
      error: error.message
    });
  }
};

// @desc    Generate Titles and Tags
// @route   POST /api/posts/ai/titles-tags
// @access  Private
const generateTitlesAndTags = async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content || content.length < 20) {
      return res.status(400).json({ success: false, message: 'Content too short for AI generation.' });
    }

    const aiData = await aiService.generateTitleAndTags(content);
    
    if (!aiData) {
      return res.status(500).json({ success: false, message: 'AI failed to generate valid data.' });
    }

    res.json({
      success: true,
      data: aiData
    });
  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ success: false, message: 'AI Service Error' });
  }
};

// @desc    Fix Spelling & Grammar
// @route   POST /api/posts/ai/spellcheck
// @access  Private
const spellCheckPost = async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({ success: false, message: 'Content is required.' });
    }

    const correctedText = await aiService.checkSpellingAndGrammar(content);

    res.json({
      success: true,
      data: { correctedText }
    });
  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ success: false, message: 'AI Service Error' });
  }
};

// @desc    Summarize someone else's blog
// @route   POST /api/posts/:id/summarize
// @access  Private
const summarizePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ success: false, message: 'Post not found' });
    }

    // If summary already exists in DB, return it instantly (Saves API quota!)
    if (post.aiSummary) {
      return res.json({
        success: true,
        data: { summary: post.aiSummary, cached: true }
      });
    }

    // Generate new summary
    const summary = await aiService.summarizeContent(post.content);
    
    // Save to DB for next time
    post.aiSummary = summary;
    await post.save();

    res.json({
      success: true,
      data: { summary, cached: false }
    });
  } catch (error) {
    console.error('AI Error:', error);
    res.status(500).json({ success: false, message: 'AI Service Error' });
  }
};

module.exports = {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  likePost,
  // Add new ones here
  generateTitlesAndTags,
  spellCheckPost,
  summarizePost
};

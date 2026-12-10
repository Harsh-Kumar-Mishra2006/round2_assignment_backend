// middleware/aiRateLimiter.js
const rateLimit = require('express-rate-limit');

// Limit AI requests to 5 per minute per IP address
const aiRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 5, // Limit each IP to 5 AI requests per windowMs
  message: {
    success: false,
    message: 'Too many AI requests from this IP. Please wait a minute and try again.'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Middleware to prevent token abuse (max 3000 characters)
const checkContentLength = (req, res, next) => {
  const { content } = req.body;
  
  if (content && content.length > 3000) {
    return res.status(400).json({
      success: false,
      message: 'Content is too long for AI processing. Please limit to 3000 characters.'
    });
  }
  next();
};

module.exports = { aiRateLimiter, checkContentLength };
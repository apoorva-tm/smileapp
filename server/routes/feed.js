const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Post = require('../models/Post');

// Get feed (posts from followed users)
router.get('/', auth, async (req, res) => {
  try {
    const user = await require('../models/User').findById(req.user._id);
    
    const feedPosts = await Post.find({
      user: { $in: [...user.following, req.user._id] }
    })
      .populate('user', 'username profilePicture')
      .populate('likes', 'username')
      .populate('comments.user', 'username profilePicture')
      .sort({ createdAt: -1 });

    res.json(feedPosts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;


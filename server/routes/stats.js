const express = require('express');
const router = express.Router();
const Music = require('../models/Music');
const Video = require('../models/Video');
const Blog = require('../models/Blog');
const { authenticate } = require('../middleware/auth');

// GET /api/stats/dashboard - Admin dashboard overview stats
router.get('/dashboard', authenticate, async (req, res, next) => {
  try {
    const [
      totalMusic, publishedMusic, totalVideos, publishedVideos,
      totalPosts, publishedPosts,
      topMusic, topVideos, topPosts,
      recentMusic, recentVideos, recentPosts
    ] = await Promise.all([
      Music.countDocuments(),
      Music.countDocuments({ isPublished: true }),
      Video.countDocuments(),
      Video.countDocuments({ isPublished: true }),
      Blog.countDocuments(),
      Blog.countDocuments({ isPublished: true }),
      Music.find({ isPublished: true }).sort({ playCount: -1 }).limit(5).select('title artist playCount downloadCount coverImage'),
      Video.find({ isPublished: true }).sort({ viewCount: -1 }).limit(5).select('title viewCount downloadCount thumbnail'),
      Blog.find({ isPublished: true }).sort({ viewCount: -1 }).limit(5).select('title viewCount readTime coverImage'),
      Music.find().sort({ createdAt: -1 }).limit(5).select('title artist isPublished createdAt'),
      Video.find().sort({ createdAt: -1 }).limit(5).select('title isPublished createdAt'),
      Blog.find().sort({ createdAt: -1 }).limit(5).select('title isPublished publishedAt createdAt')
    ]);

    const totalDownloads = await Music.aggregate([
      { $group: { _id: null, total: { $sum: '$downloadCount' } } }
    ]);
    const totalPlays = await Music.aggregate([
      { $group: { _id: null, total: { $sum: '$playCount' } } }
    ]);
    const totalViews = await Video.aggregate([
      { $group: { _id: null, total: { $sum: '$viewCount' } } }
    ]);

    res.json({
      success: true,
      data: {
        overview: {
          music: { total: totalMusic, published: publishedMusic, drafts: totalMusic - publishedMusic },
          videos: { total: totalVideos, published: publishedVideos, drafts: totalVideos - publishedVideos },
          blog: { total: totalPosts, published: publishedPosts, drafts: totalPosts - publishedPosts },
          engagement: {
            totalMusicDownloads: totalDownloads[0]?.total || 0,
            totalMusicPlays: totalPlays[0]?.total || 0,
            totalVideoViews: totalViews[0]?.total || 0
          }
        },
        topContent: { music: topMusic, videos: topVideos, posts: topPosts },
        recent: { music: recentMusic, videos: recentVideos, posts: recentPosts }
      }
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/stats/public - Public stats for homepage
router.get('/public', async (req, res, next) => {
  try {
    const [musicCount, videoCount, postCount] = await Promise.all([
      Music.countDocuments({ isPublished: true }),
      Video.countDocuments({ isPublished: true }),
      Blog.countDocuments({ isPublished: true })
    ]);

    res.json({ success: true, data: { music: musicCount, videos: videoCount, posts: postCount } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

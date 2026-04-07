const dbConnect = require('../config/db');
const Post = require('../models/Post');

const postsController = {
    // GET /api/posts - Get posts with pagination and filtering
    getPosts: async (req, res) => {
        await dbConnect();

        const { slug, categorySlug, page = 1, limit = 10 } = req.query;

        try {
            // Scenario 1: Single Post by Slug
            if (slug) {
                const post = await Post.findOne({ slug }).lean();
                if (!post) {
                    return res.status(404).json({
                        success: false,
                        error: 'Post not found'
                    });
                }
                return res.status(200).json({ success: true, post });
            }

            // Scenario 2: List Posts (with Pagination & Category Filter)
            const query = {};
            if (categorySlug) {
                query.categorySlug = categorySlug;
            }

            const pageNum = parseInt(page, 10);
            const limitNum = parseInt(limit, 10);
            const skip = (pageNum - 1) * limitNum;

            const [posts, totalPosts] = await Promise.all([
                Post.find(query)
                    .sort({ createdAt: -1 }) // Sort by newest first
                    .skip(skip)
                    .limit(limitNum)
                    .lean(),
                Post.countDocuments(query),
            ]);

            const totalPages = Math.ceil(totalPosts / limitNum);

            return res.status(200).json({
                success: true,
                posts,
                pagination: {
                    currentPage: pageNum,
                    totalPages,
                    totalPosts,
                    hasNextPage: pageNum < totalPages,
                    hasPrevPage: pageNum > 1,
                },
            });
        } catch (error) {
            console.error('Error fetching posts:', error);
            return res.status(500).json({
                success: false,
                error: 'Internal Server Error'
            });
        }
    }
};

module.exports = postsController;

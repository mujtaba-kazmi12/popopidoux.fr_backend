const express = require('express');
const postsController = require('../controllers/postsController');

const router = express.Router();

// GET /api/posts - Get posts (single by slug or list with pagination)
router.get('/', postsController.getPosts);

module.exports = router;

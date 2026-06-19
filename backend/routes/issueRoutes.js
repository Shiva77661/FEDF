const express = require('express');
const router  = express.Router();
const {
  issueBook,
  returnBook,
  getAllIssuedBooks,
  getMyIssuedBooks,
  getDashboardStats,
} = require('../controllers/issueController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

// NOTE: more-specific paths MUST come before less-specific ones
router.get( '/issued-books/stats', protect, adminOnly,  getDashboardStats);
router.get( '/issued-books/my',    protect,             getMyIssuedBooks);
router.get( '/issued-books',       protect, adminOnly,  getAllIssuedBooks);

router.post('/issue-book',         protect,             issueBook);
router.post('/return-book',        protect,             returnBook);

module.exports = router;

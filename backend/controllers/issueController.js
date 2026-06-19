const Issue = require('../models/Issue');
const Book  = require('../models/Book');
const User  = require('../models/User');

// ── Helper: mark overdue records ────────────────────────────────────────────
async function syncOverdue(issues) {
  const now = new Date();
  for (const issue of issues) {
    if (issue.status === 'issued' && now > issue.dueDate) {
      issue.status = 'overdue';
      await issue.save();
    }
  }
}

// @desc  Issue a book to the logged-in student
// @route POST /issue-book
// @access Private
const issueBook = async (req, res) => {
  try {
    const { bookId } = req.body;
    const studentId  = req.user._id;

    if (!bookId) {
      return res.status(400).json({ message: 'bookId is required' });
    }

    const book = await Book.findById(bookId);
    if (!book) return res.status(404).json({ message: 'Book not found' });

    if (book.availableQuantity <= 0) {
      return res.status(400).json({ message: 'This book is currently unavailable' });
    }

    // Prevent duplicate active issue
    const existing = await Issue.findOne({
      book: bookId,
      student: studentId,
      status: { $in: ['issued', 'overdue'] },
    });
    if (existing) {
      return res.status(400).json({ message: 'You already have this book borrowed' });
    }

    const issue = await Issue.create({ book: bookId, student: studentId });
    book.availableQuantity -= 1;
    await book.save();

    await issue.populate('book', 'title author category');
    res.status(201).json({ message: 'Book issued successfully', issue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Return a borrowed book
// @route POST /return-book
// @access Private
const returnBook = async (req, res) => {
  try {
    const { issueId } = req.body;

    if (!issueId) {
      return res.status(400).json({ message: 'issueId is required' });
    }

    const issue = await Issue.findById(issueId).populate('book');
    if (!issue) return res.status(404).json({ message: 'Issue record not found' });
    if (issue.status === 'returned') {
      return res.status(400).json({ message: 'This book has already been returned' });
    }

    // Only the student who borrowed it, or an admin, may return
    if (req.user.role !== 'admin' && issue.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorised to return this book' });
    }

    // Fine: ₹5 per day overdue
    const now  = new Date();
    let fine   = 0;
    if (now > issue.dueDate) {
      const daysLate = Math.ceil((now - issue.dueDate) / (1000 * 60 * 60 * 24));
      fine = daysLate * 5;
    }

    issue.returnDate = now;
    issue.status     = 'returned';
    issue.fine       = fine;
    await issue.save();

    await Book.findByIdAndUpdate(issue.book._id, { $inc: { availableQuantity: 1 } });

    res.json({ message: 'Book returned successfully', issue, fine });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get all issued books (admin)
// @route GET /issued-books
// @access Admin
const getAllIssuedBooks = async (req, res) => {
  try {
    const issues = await Issue.find()
      .populate('book',    'title author category')
      .populate('student', 'name email')
      .sort({ createdAt: -1 });

    await syncOverdue(issues);
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Get student's own borrowing history
// @route GET /issued-books/my
// @access Private
const getMyIssuedBooks = async (req, res) => {
  try {
    const issues = await Issue.find({ student: req.user._id })
      .populate('book', 'title author category coverColor')
      .sort({ createdAt: -1 });

    await syncOverdue(issues);
    res.json(issues);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc  Admin dashboard stats
// @route GET /issued-books/stats
// @access Admin
const getDashboardStats = async (req, res) => {
  try {
    const totalBooks   = await Book.countDocuments();
    const totalUsers   = await User.countDocuments({ role: 'student' });
    const issuedBooks  = await Issue.countDocuments({ status: { $in: ['issued', 'overdue'] } });
    const overdueBooks = await Issue.countDocuments({ status: 'overdue' });

    const availAgg = await Book.aggregate([
      { $group: { _id: null, total: { $sum: '$availableQuantity' } } },
    ]);
    const availableBooks = availAgg[0]?.total || 0;

    const recentActivity = await Issue.find()
      .populate('book',    'title author')
      .populate('student', 'name email')
      .sort({ createdAt: -1 })
      .limit(10);

    res.json({ totalBooks, totalUsers, issuedBooks, availableBooks, overdueBooks, recentActivity });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { issueBook, returnBook, getAllIssuedBooks, getMyIssuedBooks, getDashboardStats };

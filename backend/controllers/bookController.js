const Book = require('../models/Book');

// @desc    Get all books
// @route   GET /books
// @access  Private
const getBooks = async (req, res) => {
  try {
    const { search, category, available } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { author: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }

    if (category && category !== 'all') {
      filter.category = { $regex: category, $options: 'i' };
    }

    if (available === 'true') {
      filter.availableQuantity = { $gt: 0 };
    }

    const books = await Book.find(filter).sort({ createdAt: -1 });
    res.json(books);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Get single book
// @route   GET /books/:id
// @access  Private
const getBookById = async (req, res) => {
  try {
    const book = await Book.findById(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json(book);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Add new book
// @route   POST /books
// @access  Admin
const addBook = async (req, res) => {
  try {
    const { title, author, category, isbn, description, totalQuantity, coverColor } = req.body;

    if (!title || !author || !category || !totalQuantity) {
      return res.status(400).json({ message: 'Title, author, category, and quantity are required' });
    }

    const book = await Book.create({
      title,
      author,
      category,
      isbn,
      description,
      totalQuantity: Number(totalQuantity),
      availableQuantity: Number(totalQuantity),
      coverColor: coverColor || '#4F46E5',
    });

    res.status(201).json({ message: 'Book added successfully', book });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Update book
// @route   PUT /books/:id
// @access  Admin
const updateBook = async (req, res) => {
  try {
    const { title, author, category, isbn, description, totalQuantity, coverColor } = req.body;
    const book = await Book.findById(req.params.id);

    if (!book) return res.status(404).json({ message: 'Book not found' });

    const oldTotal = book.totalQuantity;
    const newTotal = totalQuantity !== undefined ? Number(totalQuantity) : oldTotal;
    const diff = newTotal - oldTotal;

    book.title = title || book.title;
    book.author = author || book.author;
    book.category = category || book.category;
    book.isbn = isbn !== undefined ? isbn : book.isbn;
    book.description = description !== undefined ? description : book.description;
    book.totalQuantity = newTotal;
    book.availableQuantity = Math.max(0, book.availableQuantity + diff);
    book.coverColor = coverColor || book.coverColor;

    await book.save();
    res.json({ message: 'Book updated successfully', book });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Delete book
// @route   DELETE /books/:id
// @access  Admin
const deleteBook = async (req, res) => {
  try {
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) return res.status(404).json({ message: 'Book not found' });
    res.json({ message: 'Book deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// @desc    Get unique categories
// @route   GET /books/categories
// @access  Private
const getCategories = async (req, res) => {
  try {
    const categories = await Book.distinct('category');
    res.json(categories);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getBooks, getBookById, addBook, updateBook, deleteBook, getCategories };

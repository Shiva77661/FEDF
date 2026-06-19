const mongoose = require('mongoose');

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
    },
    author: {
      type: String,
      required: [true, 'Author is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
    isbn: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    totalQuantity: {
      type: Number,
      required: [true, 'Quantity is required'],
      min: [1, 'Quantity must be at least 1'],
      default: 1,
    },
    // availableQuantity is always set explicitly in the controller — no dynamic default
    availableQuantity: {
      type: Number,
      min: 0,
      default: 1,
    },
    coverColor: {
      type: String,
      default: '#4F46E5',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Book', bookSchema);

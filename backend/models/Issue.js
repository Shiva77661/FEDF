const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema(
  {
    book: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Book',
      required: true,
    },
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    issueDate: {
      type: Date,
      default: Date.now,
    },
    dueDate: {
      type: Date,
      default: function () {
        const date = new Date();
        date.setDate(date.getDate() + 14); // 14 days from now
        return date;
      },
    },
    returnDate: {
      type: Date,
      default: null,
    },
    status: {
      type: String,
      enum: ['issued', 'returned', 'overdue'],
      default: 'issued',
    },
    fine: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Auto-compute overdue status
issueSchema.methods.computeStatus = function () {
  if (this.status === 'returned') return 'returned';
  if (new Date() > this.dueDate) return 'overdue';
  return 'issued';
};

module.exports = mongoose.model('Issue', issueSchema);

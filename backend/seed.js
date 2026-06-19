/**
 * seed.js — Populates the DB with realistic sample data.
 *
 * Run manually:  node backend/seed.js        (from project root)
 *            or  node seed.js                (from inside backend/)
 *
 * Also called automatically by server.js when the DB is empty.
 */
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const mongoose = require('mongoose');
const User     = require('./models/User');
const Book     = require('./models/Book');
const Issue    = require('./models/Issue');

// ─────────────────────────────────────────────────────────────
//  Sample Books  (15 diverse, realistic entries)
// ─────────────────────────────────────────────────────────────
const BOOKS = [
  {
    title: 'Artificial Intelligence: A Modern Approach',
    author: 'Stuart Russell & Peter Norvig',
    category: 'Artificial Intelligence',
    isbn: '978-0-13-468599-1',
    description: 'The definitive textbook on AI — covers search, knowledge, planning, learning, and perception in one comprehensive volume.',
    totalQuantity: 6,
    coverColor: '#6366F1',
  },
  {
    title: 'Hands-On Machine Learning with Scikit-Learn & TensorFlow',
    author: 'Aurélien Géron',
    category: 'Machine Learning',
    isbn: '978-1-49-209851-4',
    description: 'Practical guide to building intelligent systems using Python, covering neural networks, SVMs, decision trees, and more.',
    totalQuantity: 5,
    coverColor: '#F59E0B',
  },
  {
    title: 'The Web Developer Bootcamp',
    author: 'Colt Steele',
    category: 'Web Development',
    isbn: '978-1-09-136865-2',
    description: 'A complete course in modern web development — HTML, CSS, JavaScript, Node.js, and databases, all in one place.',
    totalQuantity: 7,
    coverColor: '#10B981',
  },
  {
    title: 'Introduction to Algorithms (CLRS)',
    author: 'Cormen, Leiserson, Rivest & Stein',
    category: 'Data Structures',
    isbn: '978-0-26-204630-5',
    description: 'The gold standard reference for algorithms and data structures, used in universities worldwide.',
    totalQuantity: 5,
    coverColor: '#3B82F6',
  },
  {
    title: 'Data Structures and Algorithms Made Easy',
    author: 'Narasimha Karumanchi',
    category: 'Data Structures',
    isbn: '978-8-19-246270-7',
    description: 'Step-by-step solutions to hundreds of algorithm problems with clear explanations and diagrams.',
    totalQuantity: 8,
    coverColor: '#EF4444',
  },
  {
    title: 'Deep Learning',
    author: 'Ian Goodfellow, Yoshua Bengio & Aaron Courville',
    category: 'Machine Learning',
    isbn: '978-0-26-203561-3',
    description: 'Authoritative textbook on deep learning fundamentals, written by the pioneers of the field.',
    totalQuantity: 4,
    coverColor: '#8B5CF6',
  },
  {
    title: 'Clean Code',
    author: 'Robert C. Martin',
    category: 'Software Engineering',
    isbn: '978-0-13-235088-4',
    description: 'A handbook of agile software craftsmanship. Learn to write code that is readable, maintainable, and elegant.',
    totalQuantity: 6,
    coverColor: '#06B6D4',
  },
  {
    title: 'Python Crash Course',
    author: 'Eric Matthes',
    category: 'Programming',
    isbn: '978-1-59-327603-4',
    description: 'Fast-paced, thorough introduction to Python that will have you writing programs, solving problems, and building things in no time.',
    totalQuantity: 9,
    coverColor: '#FBBF24',
  },
  {
    title: 'Sapiens: A Brief History of Humankind',
    author: 'Yuval Noah Harari',
    category: 'History',
    isbn: '978-0-06-231609-7',
    description: 'From the Stone Age to Silicon Valley — a sweeping narrative of how Homo sapiens came to dominate the planet.',
    totalQuantity: 5,
    coverColor: '#D97706',
  },
  {
    title: 'A Brief History of Time',
    author: 'Stephen Hawking',
    category: 'Science',
    isbn: '978-0-55-305538-3',
    description: "Hawking's landmark exploration of cosmology — black holes, the Big Bang, and the nature of time — written for everyone.",
    totalQuantity: 5,
    coverColor: '#0EA5E9',
  },
  {
    title: 'The Pragmatic Programmer',
    author: 'David Thomas & Andrew Hunt',
    category: 'Software Engineering',
    isbn: '978-0-13-595705-9',
    description: 'Timeless advice for programmers who want to become more effective and grow their career in software development.',
    totalQuantity: 4,
    coverColor: '#F97316',
  },
  {
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    category: 'Psychology',
    isbn: '978-0-37-453355-7',
    description: "Nobel laureate Kahneman's groundbreaking exploration of the two systems that drive the way we think.",
    totalQuantity: 4,
    coverColor: '#EC4899',
  },
  {
    title: 'The Hitchhiker\'s Guide to the Galaxy',
    author: 'Douglas Adams',
    category: 'Science Fiction',
    isbn: '978-0-34-539202-3',
    description: 'Wildly funny and surprisingly insightful — join Arthur Dent on an improbable journey across the universe.',
    totalQuantity: 6,
    coverColor: '#84CC16',
  },
  {
    title: 'Mathematics for Computer Science',
    author: 'Eric Lehman & F.T. Leighton',
    category: 'Mathematics',
    isbn: '978-9-88-815073-3',
    description: 'Essential discrete mathematics for CS students — logic, proofs, number theory, graph theory, and probability.',
    totalQuantity: 5,
    coverColor: '#A78BFA',
  },
  {
    title: 'The Design of Everyday Things',
    author: 'Don Norman',
    category: 'Education',
    isbn: '978-0-46-506710-7',
    description: 'A powerful primer on how design shapes our interaction with the world — essential reading for engineers and designers alike.',
    totalQuantity: 4,
    coverColor: '#14B8A6',
  },
];

// ─────────────────────────────────────────────────────────────
//  Sample Users
// ─────────────────────────────────────────────────────────────
const USERS = [
  { name: 'Library Admin',   email: 'admin@library.com',   password: 'admin123',   role: 'admin',   phone: '+91 98765 00000' },
  { name: 'Rahul Sharma',    email: 'rahul@student.com',   password: 'student123', role: 'student', phone: '+91 98765 10001' },
  { name: 'Priya Patel',     email: 'priya@student.com',   password: 'student123', role: 'student', phone: '+91 98765 10002' },
  { name: 'Amit Verma',      email: 'amit@student.com',    password: 'student123', role: 'student', phone: '+91 98765 10003' },
  { name: 'Sneha Joshi',     email: 'sneha@student.com',   password: 'student123', role: 'student', phone: '+91 98765 10004' },
  { name: 'Karan Mehta',     email: 'karan@student.com',   password: 'student123', role: 'student', phone: '+91 98765 10005' },
];

// ─────────────────────────────────────────────────────────────
//  Helper — create a past date N days ago
// ─────────────────────────────────────────────────────────────
const daysAgo  = (n) => new Date(Date.now() - n * 86400000);
const daysFrom = (base, n) => new Date(base.getTime() + n * 86400000);

// ─────────────────────────────────────────────────────────────
//  Main seed function
// ─────────────────────────────────────────────────────────────
async function runSeed() {
  // ── Users ──────────────────────────────────────────────────
  const createdUsers = [];
  for (const u of USERS) {
    const user = await User.create(u);
    createdUsers.push(user);
  }
  const admin    = createdUsers[0]; // eslint-disable-line no-unused-vars
  const students = createdUsers.slice(1);

  console.log(`   👥  ${createdUsers.length} users created`);

  // ── Books ──────────────────────────────────────────────────
  // availableQuantity starts equal to totalQuantity; we'll reduce
  // it below as we create issued records
  const bookDocs = await Book.insertMany(
    BOOKS.map(b => ({ ...b, availableQuantity: b.totalQuantity }))
  );
  console.log(`   📚  ${bookDocs.length} books created`);

  // ── Issue records ──────────────────────────────────────────
  // We build 12 realistic records across 5 students with mixed statuses.
  // issued_date is varied so the dashboard activity feed looks rich.
  //
  // Format: { bookIndex, studentIndex, issuedDaysAgo, dueDays, status }
  // dueDays is from issue date. If returned, returnedDaysAgo provided.
  const ISSUES_PLAN = [
    // ── Returned (6 records) ─────────────────────────────────
    { bi: 0,  si: 0, issuedDaysAgo: 40, dueDays: 14, status: 'returned', returnedAfterDays: 12 },
    { bi: 2,  si: 1, issuedDaysAgo: 30, dueDays: 14, status: 'returned', returnedAfterDays: 10 },
    { bi: 7,  si: 2, issuedDaysAgo: 25, dueDays: 14, status: 'returned', returnedAfterDays: 14 },
    { bi: 9,  si: 3, issuedDaysAgo: 20, dueDays: 14, status: 'returned', returnedAfterDays:  9 },
    { bi: 12, si: 4, issuedDaysAgo: 18, dueDays: 14, status: 'returned', returnedAfterDays: 13 },
    { bi: 14, si: 0, issuedDaysAgo: 15, dueDays: 14, status: 'returned', returnedAfterDays: 11 },
    // ── Overdue (3 records) ──────────────────────────────────
    { bi: 1,  si: 1, issuedDaysAgo: 22, dueDays: 14, status: 'overdue' },
    { bi: 4,  si: 2, issuedDaysAgo: 17, dueDays: 14, status: 'overdue' },
    { bi: 6,  si: 3, issuedDaysAgo: 16, dueDays: 14, status: 'overdue' },
    // ── Currently Issued (3 records) ────────────────────────
    { bi: 3,  si: 0, issuedDaysAgo:  5, dueDays: 14, status: 'issued' },
    { bi: 8,  si: 4, issuedDaysAgo:  3, dueDays: 14, status: 'issued' },
    { bi: 11, si: 1, issuedDaysAgo:  1, dueDays: 14, status: 'issued' },
  ];

  // Build raw issue documents (bypass Mongoose timestamps so we can set historical createdAt)
  const rawIssues = [];
  const booksToDecrement = [];

  for (const plan of ISSUES_PLAN) {
    const book      = bookDocs[plan.bi];
    const student   = students[plan.si];
    const issueDate = daysAgo(plan.issuedDaysAgo);
    const dueDate   = daysFrom(issueDate, plan.dueDays);

    let returnDate = null;
    let fine       = 0;

    if (plan.status === 'returned') {
      returnDate = daysFrom(issueDate, plan.returnedAfterDays);
      if (returnDate > dueDate) {
        fine = Math.ceil((returnDate - dueDate) / 86400000) * 5;
      }
    } else if (plan.status === 'overdue') {
      fine = Math.ceil((Date.now() - dueDate) / 86400000) * 5;
    }

    rawIssues.push({
      book:       book._id,
      student:    student._id,
      issueDate,
      dueDate,
      returnDate,
      status:     plan.status,
      fine,
      createdAt:  issueDate,
      updatedAt:  returnDate || new Date(),
    });

    if (plan.status !== 'returned') {
      booksToDecrement.push(book._id);
    }
  }

  // insertMany with timestamps:false so our createdAt values are respected
  const issueDocs = await Issue.insertMany(rawIssues, { timestamps: false });

  // Decrement availableQuantity for active issues
  for (const bookId of booksToDecrement) {
    await Book.findByIdAndUpdate(bookId, { $inc: { availableQuantity: -1 } });
  }

  console.log(`   📋  ${issueDocs.length} issue records created`);
  console.log(`         • returned : ${issueDocs.filter(i => i.status === 'returned').length}`);
  console.log(`         • overdue  : ${issueDocs.filter(i => i.status === 'overdue').length}`);
  console.log(`         • issued   : ${issueDocs.filter(i => i.status === 'issued').length}`);
}

// ─────────────────────────────────────────────────────────────
//  Entry point when run directly  (node seed.js)
// ─────────────────────────────────────────────────────────────
async function seedStandalone() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('\n✅  Connected to MongoDB');

    // Wipe everything first
    await Promise.all([
      User.deleteMany({}),
      Book.deleteMany({}),
      Issue.deleteMany({}),
    ]);
    console.log('🧹  Cleared existing collections');

    await runSeed();

    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('  Seed complete!');
    console.log('  Admin   → admin@library.com   / admin123');
    console.log('  Student → rahul@student.com   / student123');
    console.log('  Student → priya@student.com   / student123');
    console.log('  Student → amit@student.com    / student123');
    console.log('  Student → sneha@student.com   / student123');
    console.log('  Student → karan@student.com   / student123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    process.exit(0);
  } catch (err) {
    console.error('❌  Seed failed:', err.message);
    process.exit(1);
  }
}

// Called from server.js when DB is empty
async function autoSeedIfEmpty() {
  const [userCount, bookCount] = await Promise.all([
    User.countDocuments(),
    Book.countDocuments(),
  ]);

  if (userCount > 0 && bookCount > 0) return; // already seeded

  console.log('🌱  Empty database detected — running auto-seed…');
  await runSeed();
  console.log('✅  Auto-seed complete. Demo credentials:');
  console.log('      Admin   → admin@library.com / admin123');
  console.log('      Student → rahul@student.com / student123');
}

module.exports = { autoSeedIfEmpty };

// Run directly if invoked as  node seed.js
if (require.main === module) {
  seedStandalone();
}

/* books.js — Book catalog (shared: admin + student) */
if (!requireAuth()) { throw 0; }

const IS_ADMIN = getUser()?.role === 'admin';

// Build sidebar
document.getElementById('sidebar').innerHTML = IS_ADMIN
  ? buildAdminSidebar('books.html')
  : buildStudentSidebar('books.html');

initDarkMode(); initSidebar(); initUserInfo();
if (IS_ADMIN && document.getElementById('add-book-btn')) {
  document.getElementById('add-book-btn').style.display = 'inline-flex';
}

let allBooks       = [];
let myIssuedIds    = [];   // books the student already has active
let deleteTargetId = null;

// ── Load student's active issues (to grey-out Borrow button) ─
async function loadMyActiveIds() {
  if (IS_ADMIN) return;
  try {
    const issues = await http('GET', '/issued-books/my');
    myIssuedIds  = issues
      .filter(i => i.status === 'issued' || i.status === 'overdue')
      .map(i => i.book?._id || i.book);
  } catch (_) {}
}

// ── Fetch + render books ─────────────────────────────────────
async function loadBooks() {
  showLoading();
  try {
    const search    = document.getElementById('search-input')?.value.trim() || '';
    const category  = document.getElementById('category-filter')?.value || 'all';
    const available = document.getElementById('avail-filter')?.value || '';
    const params    = new URLSearchParams();
    if (search && search.length)        params.set('search',    search);
    if (category && category !== 'all') params.set('category',  category);
    if (available)                      params.set('available', available);
    allBooks = await http('GET', `/books?${params.toString()}`);
    renderBooks();
  } catch(err) {
    showToast('error', 'Failed to load books', err.message);
  } finally {
    hideLoading();
  }
}

function renderBooks() {
  const container = document.getElementById('books-container');
  if (!container) return;
  const countEl = document.getElementById('book-count');
  if (countEl) countEl.textContent = `${allBooks.length} book${allBooks.length !== 1 ? 's' : ''}`;

  if (!allBooks.length) {
    container.innerHTML = `<div class="empty-state"><div class="empty-icon">📚</div><h3>No books found</h3><p>Try a different search or filter.</p></div>`;
    return;
  }
  container.innerHTML = `<div class="books-grid">${allBooks.map(b => buildBookCard(b, IS_ADMIN, myIssuedIds)).join('')}</div>`;
}

// ── Categories dropdown ───────────────────────────────────────
async function loadCategories() {
  try {
    const cats = await http('GET', '/books/categories');
    const sel  = document.getElementById('category-filter');
    if (!sel) return;
    cats.forEach(c => {
      const opt = document.createElement('option');
      opt.value = c; opt.textContent = c;
      sel.appendChild(opt);
    });
  } catch (_) {}
}

// ── Issue book ────────────────────────────────────────────────
async function issueBook(bookId) {
  showLoading();
  try {
    await http('POST', '/issue-book', { bookId });
    showToast('success', 'Borrowed!', 'Return within 14 days. Check My Books.');
    await loadMyActiveIds();
    loadBooks();
  } catch(err) {
    showToast('error', 'Could not borrow', err.message);
  } finally { hideLoading(); }
}

// ── Add / Edit modal ──────────────────────────────────────────
function openAddModal() {
  const modal = document.getElementById('book-modal');
  if (!modal) return;
  document.getElementById('modal-title').textContent = 'Add New Book';
  document.getElementById('book-id').value = '';
  document.getElementById('book-form').reset();
  document.getElementById('book-color').value = '#4F46E5';
  modal.classList.add('active');
}

function openEditModal(id) {
  const modal = document.getElementById('book-modal');
  const book  = allBooks.find(b => b._id === id);
  if (!modal || !book) return;
  document.getElementById('modal-title').textContent  = 'Edit Book';
  document.getElementById('book-id').value            = book._id;
  document.getElementById('book-title').value         = book.title;
  document.getElementById('book-author').value        = book.author;
  document.getElementById('book-category').value      = book.category;
  document.getElementById('book-qty').value           = book.totalQuantity;
  document.getElementById('book-isbn').value          = book.isbn        || '';
  document.getElementById('book-desc').value          = book.description || '';
  document.getElementById('book-color').value         = book.coverColor  || '#4F46E5';
  modal.classList.add('active');
}
function closeBookModal() { document.getElementById('book-modal')?.classList.remove('active'); }

// ── Delete modal ──────────────────────────────────────────────
function openDeleteModal(id, name) {
  const modal = document.getElementById('delete-modal');
  if (!modal) return;
  deleteTargetId = id;
  document.getElementById('delete-book-name').textContent = name;
  document.getElementById('confirm-delete-btn').onclick   = () => confirmDelete(id);
  modal.classList.add('active');
}
function closeDeleteModal() { document.getElementById('delete-modal')?.classList.remove('active'); deleteTargetId = null; }

// ── Save book ─────────────────────────────────────────────────
async function saveBook() {
  const id      = document.getElementById('book-id').value.trim();
  const payload = {
    title:         document.getElementById('book-title').value.trim(),
    author:        document.getElementById('book-author').value.trim(),
    category:      document.getElementById('book-category').value.trim(),
    totalQuantity: Number(document.getElementById('book-qty').value),
    isbn:          document.getElementById('book-isbn').value.trim(),
    description:   document.getElementById('book-desc').value.trim(),
    coverColor:    document.getElementById('book-color').value,
  };
  if (!payload.title || !payload.author || !payload.category || !payload.totalQuantity) {
    showToast('warning', 'Validation', 'Title, author, category and quantity are required.');
    return;
  }
  const btn = document.getElementById('save-book-btn');
  btn.disabled = true; btn.textContent = 'Saving…';
  try {
    if (id) { await http('PUT',  `/books/${id}`, payload); showToast('success', 'Updated', 'Book updated.'); }
    else    { await http('POST', '/books',        payload); showToast('success', 'Added',   'Book added to catalog.'); }
    closeBookModal();
    document.getElementById('category-filter').innerHTML = '<option value="all">All Categories</option>';
    loadCategories();
    loadBooks();
  } catch(err) {
    showToast('error', 'Save failed', err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></svg> Save Book';
  }
}

async function confirmDelete(id) {
  showLoading();
  try {
    await http('DELETE', `/books/${id}`);
    showToast('success', 'Deleted', 'Book removed.');
    closeDeleteModal();
    loadBooks();
  } catch(err) {
    showToast('error', 'Delete failed', err.message);
  } finally { hideLoading(); }
}

// ── Events ────────────────────────────────────────────────────
let searchTimer;
document.getElementById('search-input')?.addEventListener('input', () => {
  clearTimeout(searchTimer); searchTimer = setTimeout(loadBooks, 380);
});
document.getElementById('category-filter')?.addEventListener('change', loadBooks);
document.getElementById('avail-filter')?.addEventListener('change', loadBooks);

document.getElementById('book-modal')?.addEventListener('click',  function(e){ if(e.target===this) closeBookModal(); });
document.getElementById('delete-modal')?.addEventListener('click', function(e){ if(e.target===this) closeDeleteModal(); });

// ── Init ──────────────────────────────────────────────────────
(async () => {
  await loadMyActiveIds();
  loadCategories();
  loadBooks();
})();

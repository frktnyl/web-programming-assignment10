import { useCallback, useEffect, useState } from 'react';
import {
  createAuthor,
  deleteAuthor,
  fetchAuthors,
} from './api/authors.js';
import {
  createBook,
  deleteBook,
  fetchBooks,
  fetchStats,
  replaceBook,
  updateBook,
} from './api/books.js';
import AuthorPanel from './components/AuthorPanel.jsx';
import BookForm from './components/BookForm.jsx';
import BookList from './components/BookList.jsx';
import ErrorBanner from './components/ErrorBanner.jsx';
import FilterBar from './components/FilterBar.jsx';
import Pagination from './components/Pagination.jsx';
import StatsPanel from './components/StatsPanel.jsx';

const PAGE_LIMIT = 5;

const INITIAL_FILTERS = {
  q: '',
  genre: '',
  author: '',
  tag: '',
  read: '',
  sort: 'createdAt',
  order: 'asc',
};

export default function App() {
  const [books, setBooks] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [authors, setAuthors] = useState([]);
  const [stats, setStats] = useState(null);

  const [loadingBooks, setLoadingBooks] = useState(true);
  const [submittingBook, setSubmittingBook] = useState(false);
  const [submittingAuthor, setSubmittingAuthor] = useState(false);
  const [busyBookId, setBusyBookId] = useState(null);
  const [busyAuthorId, setBusyAuthorId] = useState(null);
  const [editingBook, setEditingBook] = useState(null);
  const [error, setError] = useState(null);
  const [refreshTick, setRefreshTick] = useState(0);

  const triggerRefresh = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadAuthors() {
      try {
        const data = await fetchAuthors(controller.signal);
        setAuthors(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err);
        }
      }
    }

    loadAuthors();
    return () => controller.abort();
  }, [refreshTick]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadBooksAndStats() {
      setLoadingBooks(true);
      try {
        const [booksResult, statsResult] = await Promise.all([
          fetchBooks(
            { ...filters, page, limit: PAGE_LIMIT },
            controller.signal,
          ),
          fetchStats(controller.signal),
        ]);
        setBooks(booksResult.books);
        setTotal(booksResult.total);
        setStats(statsResult);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoadingBooks(false);
        }
      }
    }

    loadBooksAndStats();
    return () => controller.abort();
  }, [filters, page, refreshTick]);

  function handleFilterChange(field, value) {
    setFilters((prev) => ({ ...prev, [field]: value }));
    setPage(1);
  }

  function handleResetFilters() {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  }

  async function handleBookSubmit(payload) {
    setSubmittingBook(true);
    setError(null);
    try {
      if (editingBook) {
        await replaceBook(editingBook.id, payload);
        setEditingBook(null);
      } else {
        await createBook(payload);
      }
      triggerRefresh();
      return true;
    } catch (err) {
      setError(err);
      return false;
    } finally {
      setSubmittingBook(false);
    }
  }

  async function handleToggleRead(book) {
    setBusyBookId(book.id);
    setError(null);
    try {
      const nextRead = !book.read;
      const payload = nextRead
        ? { read: true }
        : { read: false, rating: null };
      await updateBook(book.id, payload);
      triggerRefresh();
    } catch (err) {
      setError(err);
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleChangeRating(book, rating) {
    setBusyBookId(book.id);
    setError(null);
    try {
      await updateBook(book.id, { rating });
      triggerRefresh();
    } catch (err) {
      setError(err);
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleDeleteBook(book) {
    setBusyBookId(book.id);
    setError(null);
    try {
      await deleteBook(book.id);
      if (editingBook?.id === book.id) {
        setEditingBook(null);
      }
      if (books.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        triggerRefresh();
      }
    } catch (err) {
      setError(err);
    } finally {
      setBusyBookId(null);
    }
  }

  async function handleAddAuthor(payload) {
    setSubmittingAuthor(true);
    setError(null);
    try {
      await createAuthor(payload);
      triggerRefresh();
      return true;
    } catch (err) {
      setError(err);
      return false;
    } finally {
      setSubmittingAuthor(false);
    }
  }

  async function handleDeleteAuthor(author) {
    setBusyAuthorId(author.id);
    setError(null);
    try {
      await deleteAuthor(author.id);
      if (filters.author === author.id) {
        setFilters((prev) => ({ ...prev, author: '' }));
        setPage(1);
      }
      triggerRefresh();
    } catch (err) {
      setError(err);
    } finally {
      setBusyAuthorId(null);
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Reading List</h1>
      </header>

      <ErrorBanner error={error} onDismiss={() => setError(null)} />

      <StatsPanel stats={stats} />

      <AuthorPanel
        authors={authors}
        submitting={submittingAuthor}
        busyAuthorId={busyAuthorId}
        onAddAuthor={handleAddAuthor}
        onDeleteAuthor={handleDeleteAuthor}
      />

      <BookForm
        authors={authors}
        editingBook={editingBook}
        submitting={submittingBook}
        onSubmit={handleBookSubmit}
        onCancel={() => setEditingBook(null)}
      />

      <FilterBar
        filters={filters}
        authors={authors}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      <BookList
        books={books}
        loading={loadingBooks}
        busyId={busyBookId}
        onToggleRead={handleToggleRead}
        onChangeRating={handleChangeRating}
        onEdit={(book) => setEditingBook(book)}
        onDelete={handleDeleteBook}
        onSelectTag={(tag) => handleFilterChange('tag', tag)}
      />

      <Pagination
        page={page}
        limit={PAGE_LIMIT}
        total={total}
        loading={loadingBooks}
        onPageChange={setPage}
      />
    </main>
  );
}

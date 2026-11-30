import express from 'express';
import mongoose from 'mongoose';
import Author from '../models/Author.js';
import Book, { GENRES } from '../models/Book.js';
import { translateDbError } from '../utils/errors.js';

const router = express.Router();

const SORT_FIELDS = ['title', 'year', 'rating', 'createdAt'];

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parsePositiveInt(value, { min, max, name }) {
  if (!/^\d+$/.test(value)) {
    return { error: `Invalid ${name} parameter` };
  }
  const num = Number(value);
  if (num < min || (max !== undefined && num > max)) {
    return {
      error:
        max !== undefined
          ? `${name} must be between ${min} and ${max}`
          : `${name} must be at least ${min}`,
    };
  }
  return { value: num };
}

router.get('/', async (req, res, next) => {
  try {
    for (const [key, val] of Object.entries(req.query)) {
      if (Array.isArray(val)) {
        return res
          .status(400)
          .json({ error: `Query parameter "${key}" cannot be repeated` });
      }
    }

    const filter = {};
    const { genre, read, author, tag, q, sort, order, limit, page } = req.query;

    if (genre !== undefined) {
      if (!GENRES.includes(genre)) {
        return res.status(400).json({ error: 'Invalid genre parameter' });
      }
      filter.genre = genre;
    }

    if (read !== undefined) {
      if (read !== 'true' && read !== 'false') {
        return res.status(400).json({ error: 'Invalid read parameter' });
      }
      filter.read = read === 'true';
    }

    if (author !== undefined) {
      if (!mongoose.isValidObjectId(author)) {
        return res.status(400).json({ error: 'Invalid author parameter' });
      }
      filter.author = author;
    }

    if (tag !== undefined) {
      const normalizedTag = tag.trim().toLowerCase();
      if (!normalizedTag) {
        return res.status(400).json({ error: 'Invalid tag parameter' });
      }
      filter.tags = normalizedTag;
    }

    if (q !== undefined && q.trim() !== '') {
      filter.title = new RegExp(escapeRegex(q.trim()), 'i');
    }

    const sortField = sort !== undefined ? sort : 'createdAt';
    if (!SORT_FIELDS.includes(sortField)) {
      return res.status(400).json({ error: 'Invalid sort parameter' });
    }

    const sortOrder = order !== undefined ? order : 'asc';
    if (sortOrder !== 'asc' && sortOrder !== 'desc') {
      return res.status(400).json({ error: 'Invalid order parameter' });
    }

    let limitNum = 10;
    if (limit !== undefined) {
      const parsed = parsePositiveInt(limit, { min: 1, max: 50, name: 'limit' });
      if (parsed.error) return res.status(400).json({ error: parsed.error });
      limitNum = parsed.value;
    }

    let pageNum = 1;
    if (page !== undefined) {
      const parsed = parsePositiveInt(page, { min: 1, name: 'page' });
      if (parsed.error) return res.status(400).json({ error: parsed.error });
      pageNum = parsed.value;
    }

    const sortObj = { [sortField]: sortOrder === 'desc' ? -1 : 1 };
    const skip = (pageNum - 1) * limitNum;

    const [books, total] = await Promise.all([
      Book.find(filter)
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum)
        .populate('author', 'name'),
      Book.countDocuments(filter),
    ]);

    res.set('X-Total-Count', String(total));
    return res.json(books);
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

function stripId(body) {
  if (!body || typeof body !== 'object') return {};
  const { id: _id, _id: _mongoId, ...rest } = body;
  return rest;
}

async function verifyAuthorExists(authorId) {
  if (!mongoose.isValidObjectId(authorId)) {
    return 'Invalid author id';
  }
  const exists = await Author.exists({ _id: authorId });
  if (!exists) {
    return 'Author does not exist';
  }
  return null;
}

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }
    const book = await Book.findById(req.params.id).populate('author', 'name');
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    return res.json(book);
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const data = stripId(req.body);
    if (data.author !== undefined && data.author !== null && data.author !== '') {
      const authorError = await verifyAuthorExists(data.author);
      if (authorError) {
        return res.status(400).json({ error: authorError });
      }
    }

    const book = await Book.create(data);
    await book.populate('author', 'name');
    return res
      .status(201)
      .location(`/api/books/${book.id}`)
      .json(book);
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    const data = stripId(req.body);
    if (data.author !== undefined && data.author !== null && data.author !== '') {
      const authorError = await verifyAuthorExists(data.author);
      if (authorError) {
        return res.status(400).json({ error: authorError });
      }
    }

    book.title = data.title;
    book.author = data.author;
    book.year = data.year;
    book.genre = data.genre !== undefined ? data.genre : 'other';
    book.read = data.read !== undefined ? data.read : false;
    book.rating = data.rating !== undefined ? data.rating : null;
    book.tags = data.tags !== undefined ? data.tags : [];

    await book.save();
    await book.populate('author', 'name');
    return res.json(book);
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }
    const book = await Book.findById(req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }

    const data = stripId(req.body);
    if (data.author !== undefined) {
      const authorError = await verifyAuthorExists(data.author);
      if (authorError) {
        return res.status(400).json({ error: authorError });
      }
    }

    Object.assign(book, data);
    await book.save();
    await book.populate('author', 'name');
    return res.json(book);
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid book id' });
    }
    const book = await Book.findByIdAndDelete(req.params.id);
    if (!book) {
      return res.status(404).json({ error: 'Book not found' });
    }
    return res.status(204).end();
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

export default router;

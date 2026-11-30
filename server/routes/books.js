import express from 'express';
import mongoose from 'mongoose';
import Author from '../models/Author.js';
import Book from '../models/Book.js';
import { translateDbError } from '../utils/errors.js';

const router = express.Router();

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

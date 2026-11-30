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

router.get('/', async (_req, res, next) => {
  try {
    const authors = await Author.find().sort({ name: 1 });
    return res.json(authors);
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid author id' });
    }
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }
    return res.json(author);
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const author = await Author.create(stripId(req.body));
    return res
      .status(201)
      .location(`/api/authors/${author.id}`)
      .json(author);
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

router.patch('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid author id' });
    }
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }
    Object.assign(author, stripId(req.body));
    await author.save();
    return res.json(author);
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ error: 'Invalid author id' });
    }
    const author = await Author.findById(req.params.id);
    if (!author) {
      return res.status(404).json({ error: 'Author not found' });
    }
    const hasBooks = await Book.exists({ author: author._id });
    if (hasBooks) {
      return res
        .status(409)
        .json({ error: 'Cannot delete an author who still has books' });
    }
    await author.deleteOne();
    return res.status(204).end();
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

export default router;

import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import Author from './models/Author.js';
import Book from './models/Book.js';
import authorsRouter from './routes/authors.js';
import booksRouter from './routes/books.js';
import statsRouter from './routes/stats.js';

const PORT = Number(process.env.PORT) || 3000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readinglist';

const app = express();

app.use(
  cors({
    origin: CLIENT_ORIGIN,
    exposedHeaders: ['X-Total-Count'],
  }),
);
app.use(express.json());

app.use('/api/authors', authorsRouter);
app.use('/api/books', booksRouter);
app.use('/api/stats', statsRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON in request body' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Something went wrong' });
});

async function start() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    await Promise.all([Author.init(), Book.init()]);
    console.log('Connected to MongoDB and initialized indexes');
  } catch (err) {
    console.error('Failed to connect to MongoDB:', err.message);
    process.exit(1);
  }

  app.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

start();

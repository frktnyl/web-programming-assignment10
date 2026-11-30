import mongoose from 'mongoose';
import Author from './models/Author.js';
import Book from './models/Book.js';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/readinglist';

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
    await Promise.all([Author.init(), Book.init()]);

    await Book.deleteMany({});
    await Author.deleteMany({});

    const authors = await Author.create([
      { name: 'Ursula K. Le Guin', born: 1929 },
      { name: 'Carl Sagan', born: 1934 },
      { name: 'Yuval Noah Harari', born: 1976 },
      { name: 'Frank Herbert', born: 1920 },
      { name: 'Octavia E. Butler', born: 1947 },
    ]);

    const [leGuin, sagan, harari, herbert, butler] = authors;

    const books = await Book.create([
      {
        title: 'A Wizard of Earthsea',
        author: leGuin._id,
        year: 1968,
        genre: 'fantasy',
        read: true,
        rating: 5,
        tags: ['classic', 'magic', 'coming-of-age'],
      },
      {
        title: 'The Left Hand of Darkness',
        author: leGuin._id,
        year: 1969,
        genre: 'fiction',
        read: true,
        rating: 5,
        tags: ['sci-fi', 'classic'],
      },
      {
        title: 'Cosmos',
        author: sagan._id,
        year: 1980,
        genre: 'science',
        read: true,
        rating: 5,
        tags: ['astronomy', 'space'],
      },
      {
        title: 'The Demon-Haunted World',
        author: sagan._id,
        year: 1995,
        genre: 'science',
        read: false,
        rating: null,
        tags: ['skepticism'],
      },
      {
        title: 'Sapiens: A Brief History of Humankind',
        author: harari._id,
        year: 2011,
        genre: 'history',
        read: true,
        rating: 4,
        tags: ['anthropology', 'history'],
      },
      {
        title: 'Dune',
        author: herbert._id,
        year: 1965,
        genre: 'fantasy',
        read: true,
        rating: 5,
        tags: ['epic', 'desert'],
      },
      {
        title: 'Dune Messiah',
        author: herbert._id,
        year: 1969,
        genre: 'fantasy',
        read: false,
        rating: null,
        tags: [],
      },
      {
        title: 'Kindred',
        author: butler._id,
        year: 1979,
        genre: 'fiction',
        read: false,
        rating: null,
        tags: ['time-travel'],
      },
      {
        title: 'Parable of the Sower',
        author: butler._id,
        year: 1993,
        genre: 'fiction',
        read: true,
        rating: 4,
        tags: ['dystopian'],
      },
    ]);

    console.log(
      `Seeded ${authors.length} authors and ${books.length} books.`,
    );
  } finally {
    await mongoose.disconnect();
  }
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});

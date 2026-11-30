import mongoose from 'mongoose';
import { toJSONTransform } from './toJSON.js';

export const GENRES = [
  'fiction',
  'non-fiction',
  'science',
  'history',
  'fantasy',
  'other',
];

const bookSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Book title is required'],
      trim: true,
      minLength: [1, 'Title must be at least 1 character'],
      maxLength: [100, 'Title must be at most 100 characters'],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Author',
      required: [true, 'Author is required'],
    },
    year: {
      type: Number,
      required: [true, 'Publication year is required'],
      min: [1000, 'Year must be at least 1000'],
      validate: [
        {
          validator: (v) => Number.isInteger(v),
          message: 'Year must be an integer',
        },
        {
          validator: (v) => v <= new Date().getFullYear(),
          message: 'Year cannot be in the future',
        },
      ],
    },
    genre: {
      type: String,
      enum: {
        values: GENRES,
        message: `Genre must be one of: ${GENRES.join(', ')}`,
      },
      default: 'other',
    },
    read: {
      type: Boolean,
      default: false,
    },
    rating: {
      type: Number,
      default: null,
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5'],
      validate: [
        {
          validator: (v) => v === null || Number.isInteger(v),
          message: 'Rating must be an integer between 1 and 5, or null',
        },
        {
          validator: function (v) {
            if (v !== null && !this.read) {
              return false;
            }
            return true;
          },
          message: 'Rating is only allowed when the book has been read',
        },
      ],
    },
    tags: {
      type: [
        {
          type: String,
          trim: true,
          lowercase: true,
          minLength: [1, 'Each tag must be at least 1 character'],
          maxLength: [20, 'Each tag must be at most 20 characters'],
        },
      ],
      default: [],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length <= 5,
        message: 'A book can have at most 5 tags',
      },
    },
  },
  {
    timestamps: true,
    toJSON: { transform: toJSONTransform },
  },
);

bookSchema.index(
  { title: 1, author: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } },
);

const Book = mongoose.model('Book', bookSchema);

export default Book;

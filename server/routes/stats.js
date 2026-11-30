import express from 'express';
import Book from '../models/Book.js';
import { translateDbError } from '../utils/errors.js';

const router = express.Router();

router.get('/', async (_req, res, next) => {
  try {
    const [result] = await Book.aggregate([
      {
        $facet: {
          summary: [
            {
              $group: {
                _id: null,
                total: { $sum: 1 },
                read: { $sum: { $cond: ['$read', 1, 0] } },
                averageRating: { $avg: '$rating' },
              },
            },
          ],
          genres: [
            {
              $group: {
                _id: '$genre',
                count: { $sum: 1 },
              },
            },
          ],
        },
      },
    ]);

    const summary = result?.summary?.[0] ?? {
      total: 0,
      read: 0,
      averageRating: null,
    };

    const byGenre = {};
    for (const item of result?.genres ?? []) {
      if (item._id) {
        byGenre[item._id] = item.count;
      }
    }

    return res.json({
      total: summary.total,
      read: summary.read,
      unread: summary.total - summary.read,
      averageRating:
        summary.averageRating !== null
          ? Number(summary.averageRating.toFixed(2))
          : null,
      byGenre,
    });
  } catch (err) {
    return translateDbError(err, res, next);
  }
});

export default router;

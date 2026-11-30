# Reading List (Assignment 10)

Reading List app using **MongoDB**, **Mongoose**, **Docker Compose**, **Express 5**, and **React + Vite**.

## Setup & Run

1. **Database** (uses `mongo:7` in `compose.yaml` due to a `mongo:8` kernel compatibility issue on Docker Desktop, `SERVER-121912`):
   ```bash
   docker compose up -d
   ```

2. **Server** (`http://localhost:3000`, env vars: `PORT`, `CLIENT_ORIGIN`, `MONGODB_URI`):
   ```bash
   cd server
   cp .env.example .env
   npm install
   npm run seed
   npm run dev
   ```

3. **Client** (`http://localhost:5173`, env var: `VITE_API_URL`):
   ```bash
   cd client
   cp .env.example .env
   npm install
   npm run dev
   ```

## File Structure

- `compose.yaml` — MongoDB service (`127.0.0.1:27017`, `mongodb_data` volume)
- `server/models/` — `Author.js`, `Book.js`, `toJSON.js`
- `server/routes/` — `authors.js`, `books.js`, `stats.js`
- `server/utils/errors.js` — database error translator
- `server/seed.js`, `server/server.js`
- `client/src/api/` — `request.js`, `authors.js`, `books.js`
- `client/src/components/` — `AuthorPanel.jsx`, `BookForm.jsx`, `BookList.jsx`, `ErrorBanner.jsx`, `FilterBar.jsx`, `Pagination.jsx`, `StatsPanel.jsx`

> **Sorting by `rating`:** In MongoDB, `null` sorts before numbers. Unrated books (`rating: null`) appear **first** with `order=asc` and **last** with `order=desc`.

---

## Testing Evidence

### `curl --include`

**1. `GET /api/stats` (before)**
```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8

{"total":9,"read":6,"unread":3,"averageRating":4.67,"byGenre":{"fiction":3,"fantasy":3,"history":1,"science":2}}
```

**2. `GET /api/books?genre=fantasy&read=true` (`200` + `X-Total-Count`)**
```http
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Expose-Headers: X-Total-Count
X-Total-Count: 2
Content-Type: application/json; charset=utf-8

[{"title":"A Wizard of Earthsea","author":{"name":"Ursula K. Le Guin","id":"6b10b8a5d8387dac77df22a4"},"year":1968,"genre":"fantasy","read":true,"rating":5,"tags":["classic","magic","coming-of-age"],"createdAt":"2026-12-03T00:32:37.440Z","updatedAt":"2026-12-03T00:32:37.440Z","id":"6b10b8a5d8387dac77df22ae"},{"title":"Dune","author":{"name":"Frank Herbert","id":"6b10b8a5d8387dac77df22a7"},"year":1965,"genre":"fantasy","read":true,"rating":5,"tags":["epic","desert"],"createdAt":"2026-12-03T00:32:37.440Z","updatedAt":"2026-12-03T00:32:37.440Z","id":"6b10b8a5d8387dac77df22b3"}]
```

**3. `GET /api/books/:id` (`200` with populated author)**
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"title":"The Left Hand of Darkness","author":{"name":"Ursula K. Le Guin","id":"6b10b8a5d8387dac77df22a4"},"year":1969,"genre":"fiction","read":true,"rating":5,"tags":["sci-fi","classic"],"createdAt":"2026-12-03T00:32:37.440Z","updatedAt":"2026-12-03T00:32:37.440Z","id":"6b10b8a5d8387dac77df22af"}
```

**4. `POST /api/books` (`201` + `Location`)**
```http
HTTP/1.1 201 Created
Location: /api/books/6b10b8be33bc457e733a6f4a
Content-Type: application/json; charset=utf-8

{"title":"The Dispossessed","author":{"name":"Carl Sagan","id":"6b10b8a5d8387dac77df22a5"},"year":1974,"genre":"fiction","read":true,"rating":5,"tags":["anarchism","sci-fi"],"createdAt":"2026-12-03T00:33:02.084Z","updatedAt":"2026-12-03T00:33:02.084Z","id":"6b10b8be33bc457e733a6f4a"}
```

**5. `GET /api/stats` (after)**
```http
HTTP/1.1 200 OK
Content-Type: application/json; charset=utf-8

{"total":10,"read":7,"unread":3,"averageRating":4.71,"byGenre":{"science":2,"fantasy":3,"history":1,"fiction":4}}
```

**6. `POST /api/books` (`400` invalid body with `details`)**
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":"Validation failed","details":["Author is required","Book title is required","Year cannot be in the future"]}
```

**7. `POST /api/books` (`400` rating on unread book)**
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":"Validation failed","details":["Rating is only allowed when the book has been read"]}
```

**8. `GET /api/books/not-an-id` (`400` malformed id)**
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":"Invalid book id"}
```

**9. `GET /api/books/000000000000000000000000` (`404` missing id)**
```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"error":"Book not found"}
```

**10. `POST /api/books` (`400` non-existent author)**
```http
HTTP/1.1 400 Bad Request
Content-Type: application/json; charset=utf-8

{"error":"Author does not exist"}
```

**11. `POST /api/books` (`409` duplicate book)**
```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":"A book with this title and author already exists"}
```

**12. `DELETE /api/authors/:id` (`409` author has books)**
```http
HTTP/1.1 409 Conflict
Content-Type: application/json; charset=utf-8

{"error":"Cannot delete an author who still has books"}
```

**13. `DELETE /api/books/:id` (`204`, then `404` repeated)**
```http
HTTP/1.1 204 No Content
```
```http
HTTP/1.1 404 Not Found
Content-Type: application/json; charset=utf-8

{"error":"Book not found"}
```

### `mongosh`

- **`db.books.findOne()`** (`author` is stored as an `ObjectId` reference):
```js
{
  _id: ObjectId('6b10b8a5d8387dac77df22af'),
  title: 'The Left Hand of Darkness',
  author: ObjectId('6b10b8a5d8387dac77df22a4'),
  year: 1969,
  genre: 'fiction',
  read: true,
  rating: 5,
  tags: [ 'sci-fi', 'classic' ],
  createdAt: ISODate('2026-12-03T00:32:37.440Z'),
  updatedAt: ISODate('2026-12-03T00:32:37.440Z'),
  __v: 0
}
```

- **`db.authors.findOne()`**:
```js
{
  _id: ObjectId('6b10b8a5d8387dac77df22a5'),
  name: 'Carl Sagan',
  born: 1934,
  createdAt: ISODate('2026-12-03T00:32:37.431Z'),
  updatedAt: ISODate('2026-12-03T00:32:37.431Z'),
  __v: 0
}
```

- **`db.books.getIndexes()`** (`title_1_author_1` unique index with case-insensitive collation):
```js
[
  { v: 2, key: { _id: 1 }, name: '_id_' },
  {
    v: 2,
    key: { title: 1, author: 1 },
    name: 'title_1_author_1',
    background: true,
    unique: true,
    collation: { locale: 'en', strength: 2, ... }
  }
]
```

---

## Reasoning Questions

1. **Persistence:** `docker compose down` + `up -d` kept all `9` books because `compose.yaml` stores data in the named volume `mongodb_data:/data/db`. Running `docker compose down -v` deleted that volume, leaving `0` books.
2. **`unique`:** Duplicate inserts throw `MongoServerError` with code `11000`. `unique` is a MongoDB index constraint rather than a Mongoose validator, so `translateDbError` checks `err.code === 11000` and returns `409`.
3. **Update validators:** `findByIdAndUpdate` skips validators unless `{ runValidators: true }` is passed, and even then update queries lack full document context (`this.read`). Using `find` → change → `save()` validates cross-field rules like `rating` vs `read` on the whole document.
4. **Not found vs invalid:** A malformed id fails ObjectId casting (`CastError` / `isValidObjectId` false) and returns `400`. A valid 24-hex id with no matching document returns `null` from MongoDB and `404` from the API.
5. **Embedding vs referencing:** `tags` are embedded because each book has at most 5 short strings owned only by that book. `author` is referenced so multiple books share one author document without duplicating updates; if tags needed descriptions or global management, we would reference them instead.
6. **Integrity & `populate`:** Deleting an author without our check leaves books with `author: null` when populated. Listing 10 books with `populate('author', 'name')` sends **2 queries**: one for the books and one `$in` query for the unique author IDs.
7. **Secrets & config:** `server/.env` and `client/.env` hold the connection string and URLs and are gitignored, while `.env.example` files are committed. Someone else changes the database by editing their own `.env` or environment variables without touching code.

---

## Self-Study & Challenges

- **Self-study:** Used a collation (`strength: 2`) on the `(title, author)` unique index for case-insensitive uniqueness; used `Book.aggregate` (`$facet`) for `/api/stats`; noted that `isObjectIdOrHexString` is stricter than `isValidObjectId`, `mongoose.set('debug', true)` confirms `populate` uses 2 queries, `lean()` bypasses `toJSON`, and `docker compose logs` surfaces container startup errors.
- **Challenges:** `mongo:8` failed to start on Docker Desktop's Linux kernel (`SERVER-121912`), so we switched to `mongo:7`; Mongoose `max` did not invoke a dynamic function for the current year, so we moved that check into a custom `validate` function.

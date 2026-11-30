import { request } from './request.js';

export async function fetchBooks(params = {}, signal) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value));
    }
  }

  const query = search.toString();
  const path = query ? `/books?${query}` : '/books';
  const { data, headers } = await request(path, { signal });
  const totalHeader = headers.get('X-Total-Count');
  const total = totalHeader !== null ? Number(totalHeader) : data.length;

  return { books: data, total };
}

export async function createBook(payload) {
  const { data } = await request('/books', {
    method: 'POST',
    body: payload,
  });
  return data;
}

export async function replaceBook(id, payload) {
  const { data } = await request(`/books/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return data;
}

export async function updateBook(id, payload) {
  const { data } = await request(`/books/${id}`, {
    method: 'PATCH',
    body: payload,
  });
  return data;
}

export async function deleteBook(id) {
  await request(`/books/${id}`, {
    method: 'DELETE',
  });
}

export async function fetchStats(signal) {
  const { data } = await request('/stats', { signal });
  return data;
}

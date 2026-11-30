import { request } from './request.js';

export async function fetchAuthors(signal) {
  const { data } = await request('/authors', { signal });
  return data;
}

export async function createAuthor(payload) {
  const { data } = await request('/authors', {
    method: 'POST',
    body: payload,
  });
  return data;
}

export async function updateAuthor(id, payload) {
  const { data } = await request(`/authors/${id}`, {
    method: 'PATCH',
    body: payload,
  });
  return data;
}

export async function deleteAuthor(id) {
  await request(`/authors/${id}`, {
    method: 'DELETE',
  });
}

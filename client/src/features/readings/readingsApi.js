import { request } from '../../api/client.js';

export function saveReading({ id, ...reading }) {
  if (id) {
    return request(`/readings/${id}`, { method: 'PUT', body: reading });
  }

  return request('/readings', { method: 'POST', body: reading });
}

export const deleteReading = (id) => request(`/readings/${id}`, { method: 'DELETE' });

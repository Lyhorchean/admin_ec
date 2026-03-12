import { api } from './apiClient'

export async function listReviews() {
  const res = await api.get('/api/Reviews')
  return res.data
}

export async function deleteReview(id) {
  await api.delete(`/api/Reviews/${id}`)
}


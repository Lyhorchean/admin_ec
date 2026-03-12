import { api } from './apiClient'

export async function getMyProfileImages() {
  const res = await api.get('/api/UserImages/me')
  return Array.isArray(res.data) ? res.data : []
}

export async function uploadMyProfileImage(file) {
  const formData = new FormData()
  formData.append('file', file)

  const res = await api.post('/api/UserImages/me', formData)

  return res.data
}

export async function getProductImages(productId) {
  const res = await api.get(`/api/ProductImages/product/${productId}`)
  return Array.isArray(res.data) ? res.data : []
}

export async function deactivateProductImage(imageId) {
  await api.patch(`/api/ProductImages/${imageId}/deactivate`)
}

export async function uploadProductImages(productId, files, options = {}) {
  const { isMain = false } = options
  const items = Array.isArray(files) ? files : [files]
  if (items.length === 0) {
    return []
  }

  if (items.length === 1) {
    const formData = new FormData()
    formData.append('file', items[0])
    formData.append('isMain', String(Boolean(isMain)))
    const res = await api.post(`/api/ProductImages/product/${productId}`, formData)
    return [res.data]
  }

  const formData = new FormData()
  items.forEach((file) => formData.append('files', file))
  formData.append('isMain', String(Boolean(isMain)))

  try {
    const res = await api.post(`/api/ProductImages/product/${productId}/batch`, formData)
    return Array.isArray(res.data) ? res.data : []
  } catch (error) {
    if (error?.response?.status !== 404) {
      throw error
    }

    const uploadResults = []
    for (let index = 0; index < items.length; index++) {
      const file = items[index]
      const singleFormData = new FormData()
      singleFormData.append('file', file)
      singleFormData.append('isMain', String(Boolean(isMain) && index === 0))
      const res = await api.post(`/api/ProductImages/product/${productId}`, singleFormData)
      uploadResults.push(res.data)
    }
    return uploadResults
  }
}

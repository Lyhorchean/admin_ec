export function formatNumber(value) {
  return Number(value || 0).toFixed(2)
}

export function getApiErrorMessage(error, fallbackMessage) {
  const data = error?.response?.data
  if (data?.errors && typeof data.errors === 'object') {
    const firstErrorField = Object.keys(data.errors)[0]
    const firstFieldErrors = data.errors[firstErrorField]
    if (Array.isArray(firstFieldErrors) && firstFieldErrors[0]) {
      return firstFieldErrors[0]
    }
  }

  if (typeof data?.detail === 'string' && data.detail.trim()) {
    return data.detail
  }

  if (typeof data?.title === 'string' && data.title.trim()) {
    return data.title
  }

  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message
  }

  return fallbackMessage
}

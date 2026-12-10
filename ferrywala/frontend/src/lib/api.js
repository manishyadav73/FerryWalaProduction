// Single place that talks to the backend. No hard-coded hosts: the base is
// "/api" (same origin / dev proxy) unless VITE_API_BASE_URL is set at build.
const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '')
const API_ORIGIN = API_BASE.startsWith('http') ? new URL(API_BASE).origin : ''
const TOKEN_KEY = 'fw_token'
const TIMEOUT_MS = 15000
const AUTH_TIMEOUT_MS = 30000
const WARMUP_LIMIT_MS = 300000
// The host idles after 15 minutes, not 30 seconds. Reuse recent successful responses
// for two minutes to avoid a redundant DB-backed health request before every auth call.
const READY_TTL_MS = 120000
let warming = null
let probing = null
let lastReadyAt = 0

function remoteProduction() { return import.meta.env.PROD && !!API_ORIGIN }

// A single public readiness request, shared by the page-entry hint and auth.
// No credentials, no repeated background pings, and never replay a POST.
function probeBackend() {
  if (probing) return probing
  probing = (async () => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 12000)
    try {
      const res = await fetch(API_ORIGIN + '/actuator/health', {
        signal: controller.signal, cache: 'no-store', headers: { Accept: 'application/json' },
      })
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const health = await res.json()
        if (health.status === 'UP') { lastReadyAt = Date.now(); return true }
      }
      return false
    } catch { return false }
    finally { clearTimeout(timer) }
  })().finally(() => { probing = null })
  return probing
}

// Start the real user's connection while they read the homepage or fill the
// form. One attempt only: do not keep an idle free service awake artificially.
export function prewarmBackend() {
  if (!remoteProduction() || warming || Date.now() - lastReadyAt < READY_TTL_MS || navigator.onLine === false) return
  void probeBackend()
}

async function checkBackend() {
  const deadline = Date.now() + WARMUP_LIMIT_MS
  while (Date.now() < deadline) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      throw new ApiError('You are offline. Check your internet connection.', { code: 'NETWORK' })
    }
    if (await probeBackend()) return
    if (Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, Math.min(4000, deadline - Date.now())))
  }
  throw new ApiError('FerryWala is still starting or temporarily unavailable. Please try again.', { code: 'SERVER_STARTING' })
}

export function warmBackend() {
  if (!remoteProduction() || Date.now() - lastReadyAt < READY_TTL_MS) return Promise.resolve()
  if (!warming) warming = checkBackend().finally(() => { warming = null })
  return warming
}

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'ERROR', details = {} } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

let onUnauthorized = null
export function setUnauthorizedHandler(fn) {
  onUnauthorized = fn
}

export const tokenStore = {
  get() {
    try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
  },
  set(token) {
    try { token ? localStorage.setItem(TOKEN_KEY, token) : localStorage.removeItem(TOKEN_KEY) } catch { /* private mode */ }
  },
}

/** Uploaded photos come back as "/api/media/..."; make them absolute if the API is on another origin. */
export function mediaUrl(path) {
  if (!path) return null
  if (/^https?:\/\//.test(path)) return path
  return API_ORIGIN + path
}

async function request(path, { method = 'GET', body, signal, form } = {}) {
  const auth = path.startsWith('/auth/')
  if (auth) await warmBackend()
  if (signal?.aborted) throw new ApiError('Cancelled', { code: 'ABORTED' })
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), auth ? AUTH_TIMEOUT_MS : TIMEOUT_MS)
  const cancel = () => controller.abort()
  if (signal?.aborted) cancel()
  else signal?.addEventListener('abort', cancel, { once: true })

  const token = tokenStore.get()
  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  let payload
  if (form) payload = form
  else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(`${API_BASE}${path}`, { method, headers, body: payload, signal: controller.signal })
  } catch (e) {
    if (signal?.aborted) throw new ApiError('Cancelled', { code: 'ABORTED' })
    if (e?.name === 'AbortError') throw new ApiError(auth ? 'The server is slow to respond. Please try again.' : 'This is taking too long. Check your connection and try again.', { code: 'TIMEOUT' })
    throw new ApiError("Can't reach FerryWala right now. Check your connection and try again.", { code: 'NETWORK' })
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', cancel)
  }

  // A genuine JSON API response (including application validation errors) proves the backend is awake.
  if (res.status < 500 && res.headers.get('content-type')?.includes('application/json')) lastReadyAt = Date.now()
  let data = null
  if (res.status !== 204) {
    const type = res.headers.get('content-type') || ''
    if (type.includes('application/json')) data = await res.json().catch(() => null)
  }
  if (!res.ok) {
    if (res.status === 401 && token && onUnauthorized) onUnauthorized()
    throw new ApiError(data?.message || 'Something went wrong. Please try again.', {
      status: res.status,
      code: data?.code || 'ERROR',
      details: data?.details || {},
    })
  }
  return data
}

const qs = (params) => {
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.set(k, String(v))
  })
  const s = p.toString()
  return s ? `?${s}` : ''
}

export const api = {
  // auth
  register: (b) => request('/auth/register', { method: 'POST', body: b }),
  login: (b) => request('/auth/login', { method: 'POST', body: b }),
  me: (signal) => request('/auth/me', { signal }),
  updateProfile: (b) => request('/auth/me', { method: 'PUT', body: b }),
  changePassword: (b) => request('/auth/change-password', { method: 'POST', body: b }),
  verifyEmail: (token) => request(`/auth/verify-email${qs({ token })}`),
  forgotPassword: (email) => request('/auth/forgot-password', { method: 'POST', body: { email } }),
  resetPassword: (token, password) => request('/auth/reset-password', { method: 'POST', body: { token, password } }),
  resendPendingVerification: (b) => request('/auth/resend-pending-verification', { method: 'POST', body: b }),
  resendVerification: () => request('/auth/resend-verification', { method: 'POST' }),
  // public browsing
  vendorDirectory: (p, signal) => request('/vendors/directory'+qs(p), { signal }),
  nearby: (p, signal) => request(`/vendors/nearby${qs(p)}`, { signal }),
  vendor: (id, signal) => request(`/vendors/${id}`, { signal }),
  reviewsOf: (id, signal) => request(`/vendors/${id}/reviews`, { signal }),
  // customer
  placeOrder: (b) => request('/orders', { method: 'POST', body: b }),
  myOrders: (signal) => request('/orders/mine', { signal }),
  cancelOrder: (id) => request(`/orders/${id}/cancel`, { method: 'POST' }),
  reviewOrder: (id, b) => request(`/orders/${id}/review`, { method: 'POST', body: b }),
  sendSignal: (b) => request('/demand/signals', { method: 'POST', body: b }),
  // notifications
  notifications: (signal) => request('/notifications', { signal }),
  readAllNotifications: () => request('/notifications/read-all', { method: 'POST' }),
  // vendor
  vendorMe: (signal) => request('/vendor/me', { signal }),
  vendorUpdate: (b) => request('/vendor/me', { method: 'PUT', body: b }),
  vendorStatus: (online) => request('/vendor/me/status', { method: 'PUT', body: { online } }),
  vendorLocation: (b) => request('/vendor/me/location', { method: 'PUT', body: b }),
  vendorUploadImage: (file) => {
    const form = new FormData()
    form.append('file', file)
    return request('/vendor/me/image', { method: 'POST', form })
  },
  vendorDeleteImage: () => request('/vendor/me/image', { method: 'DELETE' }),
  vendorStats: (signal) => request('/vendor/stats', { signal }),
  vendorOpportunities: (p, signal) => request(`/vendor/opportunities${qs(p)}`, { signal }),
  vendorOrders: (status, signal) => request(`/vendor/orders${qs({ status })}`, { signal }),
  vendorSetOrderStatus: (id, status) => request(`/vendor/orders/${id}/status`, { method: 'PUT', body: { status } }),
  vendorProducts: (signal) => request('/vendor/products', { signal }),
  vendorCreateProduct: (b) => request('/vendor/products', { method: 'POST', body: b }),
  vendorUpdateProduct: (id, b) => request(`/vendor/products/${id}`, { method: 'PUT', body: b }),
  vendorSetAvailability: (id, available) => request(`/vendor/products/${id}/availability`, { method: 'PATCH', body: { available } }),
  vendorDeleteProduct: (id) => request(`/vendor/products/${id}`, { method: 'DELETE' }),
  vendorReviews: (signal) => request('/vendor/reviews', { signal }),
  // AI Concierge, meeting coordination, support
  conciergeStatus: (signal) => request('/concierge/status', { signal }),
  conciergeChat: (b) => request('/concierge/chat', { method: 'POST', body: b }),
  conciergeHistory: (signal) => request('/concierge/history', { signal }),
  conciergeClear: () => request('/concierge/history', { method: 'DELETE' }),
  meeting: (id, signal) => request(`/orders/${id}/meeting`, { signal }),
  meetingUpdate: (id, b) => request(`/orders/${id}/meeting/updates`, { method: 'POST', body: b }),
  sendMessage: (id, body) => request(`/orders/${id}/messages`, { method: 'POST', body: { body } }),
  startShare: (id, b) => request(`/orders/${id}/location-share`, { method: 'PUT', body: b }),
  stopShare: (id) => request(`/orders/${id}/location-share`, { method: 'DELETE' }),
  createCase: (b) => request('/support/cases', { method: 'POST', body: b }),
  myCases: (signal) => request('/support/cases/mine', { signal }),
  adminCases: (status, signal) => request(`/admin/support/cases${qs({ status })}`, { signal }),
  adminUpdateCase: (id, b) => request(`/admin/support/cases/${id}`, { method: 'PUT', body: b }),
  // admin
  adminStats: (signal) => request('/admin/stats', { signal }),
  adminUsers: (p, signal) => request(`/admin/users${qs(p)}`, { signal }),
  adminSetUserEnabled: (id, enabled) => request(`/admin/users/${id}/enabled`, { method: 'PUT', body: { enabled } }),
  adminVendors: (p, signal) => request(`/admin/vendors${qs(p)}`, { signal }),
  adminSetVendorVerified: (id, verified) => request(`/admin/vendors/${id}/verified`, { method: 'PUT', body: { verified } }),
  adminProducts: (p, signal) => request(`/admin/products${qs(p)}`, { signal }),
  adminDeleteProduct: (id) => request(`/admin/products/${id}`, { method: 'DELETE' }),
  adminOrders: (status, signal) => request(`/admin/orders${qs({ status })}`, { signal }),
  adminDemandAreas: (signal) => request('/admin/demand/areas', { signal }),
  adminSuspicious: (signal) => request('/admin/suspicious', { signal }),
}

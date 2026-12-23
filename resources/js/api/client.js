const TOKEN_STORAGE_KEY = 'agrilog_auth_token';

export class ApiError extends Error {
    /**
     * @param {string} message
     * @param {number} status
     * @param {Record<string, string[]>|null} errors
     */
    constructor(message, status = 500, errors = null) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.errors = errors;
    }
}

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
}

export function getAuthToken() {
    try {
        return window.localStorage.getItem(TOKEN_STORAGE_KEY);
    } catch {
        return null;
    }
}

export function setAuthToken(token) {
    try {
        if (token) {
            window.localStorage.setItem(TOKEN_STORAGE_KEY, token);
        } else {
            window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        }
    } catch {
        // Ignore storage errors in restricted environments
    }
}

export function clearAuthToken() {
    setAuthToken(null);
}

/**
 * Send an asynchronous JSON request to the Laravel REST API.
 *
 * @param {string} path
 * @param {{ method?: string, body?: Record<string, unknown>|null, params?: Record<string, unknown>|null, skipAuthHandler?: boolean }} options
 */
export async function apiRequest(path, options = {}) {
    const {
        method = 'GET',
        body = null,
        params = null,
        skipAuthHandler = false,
    } = options;

    let url = `/api${path.startsWith('/') ? path : `/${path}`}`;
    if (params && typeof params === 'object') {
        const searchParams = new URLSearchParams();
        Object.entries(params).forEach(([key, value]) => {
            if (value !== undefined && value !== null && String(value).trim() !== '') {
                searchParams.set(key, String(value).trim());
            }
        });
        const queryString = searchParams.toString();
        if (queryString) {
            url += `?${queryString}`;
        }
    }

    const headers = {
        Accept: 'application/json',
    };

    const token = getAuthToken();
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const fetchOptions = {
        method,
        headers,
    };

    if (body !== null && method !== 'GET' && method !== 'HEAD') {
        headers['Content-Type'] = 'application/json';
        fetchOptions.body = JSON.stringify(body);
    }

    let response;
    try {
        response = await window.fetch(url, fetchOptions);
    } catch {
        throw new ApiError(
            'Tidak dapat terhubung ke server API. Periksa koneksi atau status server Laravel.',
            0,
        );
    }

    let payload = null;
    try {
        payload = await response.json();
    } catch {
        payload = null;
    }

    if (!response.ok) {
        if (response.status === 401 && !skipAuthHandler) {
            clearAuthToken();
            if (typeof unauthorizedHandler === 'function') {
                unauthorizedHandler();
            }
        }

        const fallbackMessage = response.status === 422
            ? 'Data yang dikirim tidak valid. Periksa kembali isian Anda.'
            : 'Permintaan gagal diproses oleh server.';

        throw new ApiError(
            payload?.message || fallbackMessage,
            response.status,
            payload?.errors || null,
        );
    }

    return payload;
}

let token = null;
let account = null;
export const setToken = (value, userId = null) => {
  account = userId;
  token = value;
};
export const cacheScope = () => `${BASE_URL}:${account || 'anonymous'}`;
const BASE_URL = (process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api').replace(
  /\/$/,
  '',
);
export async function request(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
      signal: controller.signal,
    });
    if (response.status === 204) return null;
    const body = await response.json();
    if (!response.ok) throw new Error(body.message || 'Request failed. Please try again.');
    return body.data;
  } catch (error) {
    if (error.name === 'AbortError' || error instanceof TypeError)
      throw new Error('Cannot reach the server. Check your connection and API URL.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

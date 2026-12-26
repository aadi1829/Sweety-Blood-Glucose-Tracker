const SESSION_KEY = 'sweety.session';

export const SESSION_EXPIRED_EVENT = 'sweety:session-expired';

export const sessionStore = {
  read: () => JSON.parse(localStorage.getItem(SESSION_KEY)),
  save: (session) => localStorage.setItem(SESSION_KEY, JSON.stringify(session)),
  clear: () => localStorage.removeItem(SESSION_KEY),
};

export async function request(path, { method = 'GET', body } = {}) {
  const token = sessionStore.read()?.token;

  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  }).catch(() => {
    throw new Error('Cannot reach the server. Please check your connection.');
  });

  if (response.status === 204) {
    return null;
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    // A 401 without a token is just a failed login.
    if (response.status === 401 && token) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    throw new Error(data.message ?? 'Something went wrong. Please try again.');
  }

  return data;
}

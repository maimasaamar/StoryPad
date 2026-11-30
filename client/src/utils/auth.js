export const getStoredToken = () => localStorage.getItem('token');

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || '{}');
  } catch {
    return {};
  }
};

export const decodeJwtPayload = (token) => {
  if (!token) return null;

  try {
    const base64Payload = token.split('.')[1];
    if (!base64Payload) return null;

    const normalized = base64Payload.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized.padEnd(normalized.length + (4 - normalized.length % 4) % 4, '=');
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

export const getCurrentUserId = () => {
  const payload = decodeJwtPayload(getStoredToken());
  return payload?.id || null;
};

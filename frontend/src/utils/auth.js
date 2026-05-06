const AUTH_STORAGE_KEY = "attendance_auth_user";
const WELCOME_STORAGE_KEY = "attendance_welcome_message";

export const getAuthUser = () => {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null; 
  }
};

export const setAuthUser = (user) => {
  localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user || null));
};

export const clearAuthUser = () => {
  localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const setWelcomeMessage = (message) => {
  localStorage.setItem(WELCOME_STORAGE_KEY, message || "");
};

export const consumeWelcomeMessage = () => {
  const message = localStorage.getItem(WELCOME_STORAGE_KEY) || "";
  localStorage.removeItem(WELCOME_STORAGE_KEY);
  return message;
};

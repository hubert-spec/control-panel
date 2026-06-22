import { create } from 'zustand';

const useAuthStore = create((set, get) => ({
  token: localStorage.getItem('access_token') || null,
  user: JSON.parse(localStorage.getItem('user') || 'null'),

  get isAuthenticated() {
    return !!get().token;
  },

  setToken: (token) => {
    if (token) {
      localStorage.setItem('access_token', token);
    } else {
      localStorage.removeItem('access_token');
    }
    set({ token });
  },

  setUser: (user) => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user));
    } else {
      localStorage.removeItem('user');
    }
    set({ user });
  },

  login: async (email, password) => {
    const { authApi } = await import('../api/client.js');
    const response = await authApi.login(email, password);
    const { access_token, user } = response.data;
    get().setToken(access_token);
    get().setUser(user);
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    set({ token: null, user: null });
  },
}));

export default useAuthStore;

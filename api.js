import axios from 'axios';

const apiBaseUrl = (process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:5000').replace(/\/$/, '');

const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ERR_NETWORK' || error.code === 'ECONNABORTED') {
      error.friendlyMessage = `Backend API not reachable at ${apiBaseUrl}. Start it with: npm run backend`;
      error.message = error.friendlyMessage;
    }
    return Promise.reject(error);
  }
);

export default api;

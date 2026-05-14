import '../styles/globals.css';
import { ThemeProvider } from '../context/ThemeContext';
import { AuthProvider } from '../context/AuthContext';
import { ToastProvider } from '../context/ToastContext';
import Toast from '../components/Toast';

export default function MyApp({ Component, pageProps }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <Component {...pageProps} />
          <Toast />
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

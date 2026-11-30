import axios from 'axios';

// دعم متغيرات البيئة السحابية (Vercel / Netlify / Render)
// إذا كان هناك متغير بيئة VITE_API_URL نستخدمه، وإلا نستخدم الوضع الافتراضي المحلي
export const BASE_SERVER_URL =
  (import.meta.env.VITE_API_URL as string | undefined) ||
  (typeof window !== 'undefined' && window.location.port === '5184' ? '' : 'http://localhost:5184');

export const API_BASE_URL = `${BASE_SERVER_URL}/api`;

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// إضافة التوكن تلقائياً مع كل طلب إذا وجد
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('atour_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// معالجة الأخطاء — إذا انتهت صلاحية الجلسة (401) ننقل المستخدم لصفحة تسجيل الدخول
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // حذف بيانات الجلسة القديمة والانتقال لصفحة الدخول
      localStorage.removeItem('atour_token');
      localStorage.removeItem('atour_user');
      if (window.location.pathname.startsWith('/admin')) {
        window.location.href = '/login?expired=1';
      }
    }
    return Promise.reject(error);
  }
);

// معالجة الروابط لصور المنتجات وسندات الدفع
export const getFullImageUrl = (path?: string) => {
  if (!path) return '';
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  const base = BASE_SERVER_URL || '';
  return `${base}${path.startsWith('/') ? '' : '/'}${path}`;
};

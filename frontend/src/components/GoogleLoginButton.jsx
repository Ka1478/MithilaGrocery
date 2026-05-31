// frontend/src/components/GoogleLoginButton.jsx
import React, { useState } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

const GoogleLoginButton = ({ onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const navigate              = useNavigate();

  const handleCredentialResponse = async (credentialResponse) => {
    setLoading(true);
    try {
      const res = await axios.post('/api/auth/google', {
        credential: credentialResponse.credential,
      });

      localStorage.setItem('apnaration_token', res.data.token);
      localStorage.setItem('apnaration_user', JSON.stringify(res.data.user));
      axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;

      toast.success(`Welcome, ${res.data.user.name}! 🎉`);
      if (onSuccess) onSuccess();
      else window.location.href = '/';
    } catch (err) {
      toast.error(err.response?.data?.message || 'Google login failed');
    } finally { setLoading(false); }
  };

  const login = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      // Get user info from Google
      setLoading(true);
      try {
        const userInfo = await axios.get('https://www.googleapis.com/oauth2/v3/userinfo', {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });

        // Create a mock credential with the user info
        const res = await axios.post('/api/auth/google-token', {
          email:    userInfo.data.email,
          name:     userInfo.data.name,
          googleId: userInfo.data.sub,
          picture:  userInfo.data.picture,
        });

        localStorage.setItem('apnaration_token', res.data.token);
        localStorage.setItem('apnaration_user', JSON.stringify(res.data.user));
        axios.defaults.headers.common['Authorization'] = `Bearer ${res.data.token}`;

        toast.success(`Welcome, ${res.data.user.name}! 🎉`);
        window.location.href = '/';
      } catch (err) {
        toast.error('Google login failed');
      } finally { setLoading(false); }
    },
    onError: () => toast.error('Google login failed'),
  });

  return (
    <button
      onClick={() => login()}
      disabled={loading}
      className="w-full flex items-center justify-center gap-3 py-3 border-2 border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-200 font-bold rounded-xl hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all text-sm active:scale-[0.98] disabled:opacity-60"
    >
      {loading ? (
        <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"/>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
      )}
      {loading ? 'Signing in...' : 'Continue with Google'}
    </button>
  );
};

export default GoogleLoginButton;
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SEO from '../components/SEO';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode = 'login' }) {
  const { login, register, loginWithGoogle, resetPassword, isFirebaseConfigured } = useAuth();
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(mode === 'register');
  const [form, setForm] = useState({ fullName: '', phone: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    if (isRegister && form.password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }
    setBusy(true);
    try {
      if (isRegister) {
        await register(form.email.trim(), form.password, form.fullName.trim(), form.phone.trim());
      } else {
        await login(form.email.trim(), form.password);
      }
      navigate('/profile');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setError('');
    setInfo('');
    if (!form.email.trim()) {
      setError('Enter your email address first to reset your password.');
      return;
    }
    try {
      const res = await resetPassword(form.email.trim());
      setInfo(res?.message || 'Password reset email sent. Check your inbox.');
    } catch (err) {
      setError(err.message || 'Could not process password reset.');
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <SEO title={isRegister ? 'Create Account' : 'Sign In'} description="Sign in to GS CAKES AND SWEETS." path="/login" />
      <div className="rounded-3xl border border-cream-200 bg-white p-8 shadow-soft">
        <h1 className="text-center font-display text-3xl font-bold">
          {isRegister ? 'Create Account' : 'Welcome Back'}
        </h1>
        <p className="mt-1 text-center text-sm text-choco-500">
          GS CAKES AND SWEETS • Vellore
        </p>

        {error && <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</div>}
        {info && <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{info}</div>}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {isRegister && (
            <>
              <input
                required
                placeholder="Full Name"
                className="input-bakery"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              />
              <input
                placeholder="Phone Number (Optional)"
                className="input-bakery"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </>
          )}
          <input
            required
            type="email"
            placeholder="Email Address (e.g. you@example.com)"
            className="input-bakery"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <input
            required
            type="password"
            minLength={isRegister ? 6 : 1}
            placeholder={isRegister ? 'Password (min 6 characters)' : 'Password'}
            className="input-bakery"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <button type="submit" disabled={busy} className="btn-primary w-full disabled:opacity-60">
            {busy ? 'Please wait...' : isRegister ? 'Register' : 'Sign In'}
          </button>
        </form>

        {isFirebaseConfigured && (
          <button
            type="button"
            onClick={async () => {
              setError('');
              try {
                await loginWithGoogle();
                navigate('/profile');
              } catch (err) {
                setError(err.message);
              }
            }}
            className="btn-secondary mt-3 w-full"
          >
            Continue with Google
          </button>
        )}

        <div className="mt-5 flex items-center justify-between text-xs text-choco-600">
          <button
            type="button"
            onClick={() => {
              setError('');
              setInfo('');
              setIsRegister((v) => !v);
            }}
            className="hover:text-gold-600"
          >
            {isRegister ? 'Already have an account? Sign In' : 'New customer? Create Account'}
          </button>
          {!isRegister && (
            <button type="button" onClick={handleReset} className="hover:text-gold-600">
              Forgot password?
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

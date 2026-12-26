import { useState } from 'react';
import { request } from '../../api/client.js';

const EMPTY_FORM = { name: '', email: '', password: '' };

export function AuthPage({ onLogin }) {
  const [isSignup, setIsSignup] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      const path = isSignup ? '/auth/signup' : '/auth/login';
      onLogin(await request(path, { method: 'POST', body: form }));
    } catch (submitError) {
      setError(submitError.message);
    } finally {
      setIsSubmitting(false);
    }
  }

  function toggleMode() {
    setIsSignup(!isSignup);
    setError('');
  }

  return (
    <main className="auth">
      <h1>Sweety</h1>
      <p>Track your blood glucose readings.</p>

      <form className="card" onSubmit={handleSubmit} noValidate>
        <h2>{isSignup ? 'Create account' : 'Log in'}</h2>

        {isSignup && (
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} />
          </label>
        )}

        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} />
        </label>

        <label>
          Password
          <input name="password" type="password" value={form.password} onChange={handleChange} />
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <button type="submit" disabled={isSubmitting}>{isSignup ? 'Sign up' : 'Log in'}</button>
        <button type="button" className="link" onClick={toggleMode}>
          {isSignup ? 'Already have an account? Log in' : 'New here? Create an account'}
        </button>
      </form>
    </main>
  );
}

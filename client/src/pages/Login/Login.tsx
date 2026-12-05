import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PixelWindow from '../../components/PixelWindow';
import PixelIcon from '../../components/PixelIcon';
import type { LoginCredentials } from '../../types/user';
import { getErrorMessage } from '../../api/errors';

export default function Login() {
  const [form, setForm] = useState<LoginCredentials>({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(form);
      navigate('/');
    } catch (err) {
      getErrorMessage(err, 'Invalid credentials');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <PixelWindow title="login.exe">
      <h2>
        <PixelIcon name="star" size={3} />
        Log in
      </h2>
      <form onSubmit={handleSubmit} className="auth-form">
        <input
          name="identifier"
          type="text"
          placeholder="Email or username"
          value={form.identifier}
          onChange={handleChange}
          required
          className="ev-input"
        />
        <input
          name="password"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={handleChange}
          required
          className="ev-input"
        />
        {error && <p className="auth-error">{error}</p>}
        <button type="submit" className="ev-btn" disabled={submitting}>
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>
      <p className="auth-footer">
        Don't have an account? <Link to="/signup">Sign up</Link>
      </p>
      </PixelWindow>
    </div>
  );
}

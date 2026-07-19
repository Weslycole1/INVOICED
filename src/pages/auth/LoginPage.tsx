import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import { buttonPrimaryClass, errorClass, inputClass, labelClass, successClass } from '../../components/ui/formStyles';

const LoginPage: React.FC = () => {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const { error: authError } = await signIn(email, password);
    setLoading(false);

    if (authError) {
      setError(authError.message || 'We could not sign you in right now. Please check your credentials and try again.');
      return;
    }

    setSuccess('Signed in successfully. Redirecting…');
    window.setTimeout(() => navigate('/dashboard'), 250);
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to manage your invoices">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className={labelClass}>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="••••••••"
            className={inputClass}
          />
        </div>

        {error && <p className={errorClass}>{error}</p>}
        {success && <p className={successClass}>{success}</p>}

        <button type="submit" disabled={loading} className={buttonPrimaryClass}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="mt-6 text-center space-y-2">
        <Link to="/forgot-password" className="text-sm text-[#3B82F6] hover:underline">
          Forgot password?
        </Link>
        <p className="text-sm text-[#9CA3AF]">
          Don&apos;t have an account?{' '}
          <Link to="/signup" className="text-[#3B82F6] hover:underline font-medium">
            Sign up
          </Link>
        </p>
      </div>
    </AuthLayout>
  );
};

export default LoginPage;

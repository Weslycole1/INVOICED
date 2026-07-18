import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import { useAuth } from '../../contexts/AuthContext';
import { buttonPrimaryClass, errorClass, inputClass, labelClass, successClass } from '../../components/ui/formStyles';

const ForgotPasswordPage: React.FC = () => {
  const { resetPassword } = useAuth();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const { error: authError } = await resetPassword(email);
    setLoading(false);

    if (authError) {
      setError(authError.message);
      return;
    }

    setSuccess('Password reset link sent! Check your email inbox.');
  };

  return (
    <AuthLayout title="Reset password" subtitle="We'll send you a link to reset your password">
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

        {error && <p className={errorClass}>{error}</p>}
        {success && <p className={successClass}>{success}</p>}

        <button type="submit" disabled={loading} className={buttonPrimaryClass}>
          {loading ? 'Sending...' : 'Send Reset Link'}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#9CA3AF]">
        <Link to="/login" className="text-[#3B82F6] hover:underline font-medium">
          Back to sign in
        </Link>
      </p>
    </AuthLayout>
  );
};

export default ForgotPasswordPage;

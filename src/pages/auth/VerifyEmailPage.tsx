import React from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../../components/auth/AuthLayout';
import { buttonPrimaryClass } from '../../components/ui/formStyles';

const VerifyEmailPage: React.FC = () => (
  <AuthLayout title="Verify your email" subtitle="We sent a verification link to your email address">
    <div className="text-center space-y-4">
      <div className="text-5xl">📧</div>
      <p className="text-[#9CA3AF] text-sm">
        Click the link in your email to verify your account. Once verified, you can sign in and start creating invoices.
      </p>
      <Link to="/login" className={`${buttonPrimaryClass} inline-block text-center`}>
        Go to Sign In
      </Link>
    </div>
  </AuthLayout>
);

export default VerifyEmailPage;

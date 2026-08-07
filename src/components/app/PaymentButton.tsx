import React, { useState } from 'react';
import { buttonPrimaryClass } from '../ui/formStyles';
import { isPaystackConfigured, isFlutterwaveConfigured, initiatePaystackPayment, initiateFlutterwavePayment, generatePaymentReference } from '../../lib/payments';
import { markInvoicePaid } from '../../lib/invoices';

interface PaymentButtonProps {
  invoiceId: string;
  email: string;
  amount: number;
  currency: 'NGN' | 'USD' | 'EUR' | 'GBP';
  onPaid?: () => void;
}

const PaymentButton: React.FC<PaymentButtonProps> = ({ invoiceId, email, amount, currency, onPaid }) => {
  const [loading, setLoading] = useState(false);

  const handlePayment = async (provider: 'paystack' | 'flutterwave') => {
    setLoading(true);
    const reference = generatePaymentReference(invoiceId);

    const params = {
      email,
      amount,
      currency,
      reference,
      invoiceId,
      onSuccess: async (paymentRef: string) => {
        await markInvoicePaid(invoiceId, paymentRef, provider);
        onPaid?.();
        setLoading(false);
      },
      onClose: () => setLoading(false),
    };

    try {
      if (provider === 'paystack') {
        await initiatePaystackPayment(params);
      } else {
        await initiateFlutterwavePayment(params);
      }
    } catch {
      setLoading(false);
    }
  };

  if (!isPaystackConfigured() && !isFlutterwaveConfigured()) {
    return (
      <p className="text-sm text-[#9CA3AF] italic">
        Payment integration not configured. Add Paystack or Flutterwave keys to .env
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {isPaystackConfigured() && (
        <button
          type="button"
          disabled={loading}
          onClick={() => handlePayment('paystack')}
          className={`${buttonPrimaryClass} w-auto min-h-[44px] bg-[#00C3F7] hover:bg-[#00a8d6] px-4 py-2.5`}
        >
          {loading ? 'Processing...' : 'Pay with Paystack'}
        </button>
      )}
      {isFlutterwaveConfigured() && (
        <button
          type="button"
          disabled={loading}
          onClick={() => handlePayment('flutterwave')}
          className={`${buttonPrimaryClass} w-auto min-h-[44px] bg-[#F5A623] hover:bg-[#d9901a] px-4 py-2.5`}
        >
          {loading ? 'Processing...' : 'Pay with Flutterwave'}
        </button>
      )}
    </div>
  );
};

export default PaymentButton;

export interface PaymentConfig {
  paystackPublicKey: string;
  flutterwavePublicKey: string;
}

export const getPaymentConfig = (): PaymentConfig => ({
  paystackPublicKey: import.meta.env.VITE_PAYSTACK_PUBLIC_KEY || '',
  flutterwavePublicKey: import.meta.env.VITE_FLUTTERWAVE_PUBLIC_KEY || '',
});

export const isPaystackConfigured = () => Boolean(import.meta.env.VITE_PAYSTACK_PUBLIC_KEY);
export const isFlutterwaveConfigured = () => Boolean(import.meta.env.VITE_FLUTTERWAVE_PUBLIC_KEY);

export interface PaymentInitParams {
  email: string;
  amount: number;
  currency: 'NGN' | 'USD' | 'EUR' | 'GBP';
  reference: string;
  invoiceId: string;
  onSuccess: (reference: string) => void;
  onClose: () => void;
}

declare global {
  interface Window {
    PaystackPop?: {
      setup: (config: Record<string, unknown>) => { openIframe: () => void };
    };
    FlutterwaveCheckout?: (config: Record<string, unknown>) => void;
  }
}

export const loadPaystackScript = (): Promise<void> =>
  new Promise((resolve, reject) => {
    if (window.PaystackPop) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://js.paystack.co/v1/inline.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Paystack'));
    document.head.appendChild(script);
  });

export const loadFlutterwaveScript = (): Promise<void> =>
  new Promise((resolve, reject) => {
    if (window.FlutterwaveCheckout) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.flutterwave.com/v3.js';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Flutterwave'));
    document.head.appendChild(script);
  });

export const initiatePaystackPayment = async (params: PaymentInitParams) => {
  const { paystackPublicKey } = getPaymentConfig();
  if (!paystackPublicKey) throw new Error('Paystack is not configured');

  await loadPaystackScript();

  const handler = window.PaystackPop!.setup({
    key: paystackPublicKey,
    email: params.email,
    amount: Math.round(params.amount * 100),
    currency: params.currency,
    ref: params.reference,
    callback: (response: { reference: string }) => {
      params.onSuccess(response.reference);
    },
    onClose: params.onClose,
  });

  handler.openIframe();
};

export const initiateFlutterwavePayment = async (params: PaymentInitParams) => {
  const { flutterwavePublicKey } = getPaymentConfig();
  if (!flutterwavePublicKey) throw new Error('Flutterwave is not configured');

  await loadFlutterwaveScript();

  window.FlutterwaveCheckout!({
    public_key: flutterwavePublicKey,
    tx_ref: params.reference,
    amount: params.amount,
    currency: params.currency,
    payment_options: 'card,banktransfer,ussd',
    customer: { email: params.email },
    callback: (response: { transaction_id: string }) => {
      params.onSuccess(response.transaction_id);
    },
    onclose: params.onClose,
  });
};

export const generatePaymentReference = (invoiceId: string) =>
  `INV-${invoiceId.slice(0, 8)}-${Date.now()}`;

import React from 'react';
import type { InvoiceStatus } from '../../types/database';
import { STATUS_COLORS, STATUS_LABELS } from '../../lib/invoiceUtils';

interface StatusBadgeProps {
  status: InvoiceStatus;
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => (
  <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${STATUS_COLORS[status]}`}>
    {STATUS_LABELS[status]}
  </span>
);

export default StatusBadge;

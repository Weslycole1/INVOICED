import React from 'react';
import type { InvoiceData, InvoiceItem } from '../../types/invoice';

interface InvoiceFormProps {
  invoiceData: InvoiceData;
  setInvoiceData: React.Dispatch<React.SetStateAction<InvoiceData>>;
}

const InvoiceForm: React.FC<InvoiceFormProps> = ({ invoiceData, setInvoiceData }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setInvoiceData(prev => ({ ...prev, [name]: value }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setInvoiceData(prev => ({ ...prev, businessLogo: '' }));
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result === 'string') {
        setInvoiceData(prev => ({ ...prev, businessLogo: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleItemChange = (index: number, field: keyof InvoiceItem, value: string | number) => {
    const newItems = [...invoiceData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    
    // Auto calculate amount
    if (field === 'quantity' || field === 'rate') {
      newItems[index].amount = Number(newItems[index].quantity || 0) * Number(newItems[index].rate || 0);
    }
    
    setInvoiceData(prev => ({ ...prev, items: newItems }));
  };

  const addItem = () => {
    setInvoiceData(prev => ({
      ...prev,
      items: [...prev.items, { id: crypto.randomUUID(), description: '', quantity: 1, rate: 0, amount: 0 }]
    }));
  };

  const removeItem = (index: number) => {
    setInvoiceData(prev => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index)
    }));
  };

  const inputClass = "bg-[#1F2937] border border-[#374151] text-white placeholder-[#6B7280] focus:border-[#3B82F6] outline-none rounded-lg px-3 py-2.5 w-full transition-colors";
  const labelClass = "block text-sm text-[#9CA3AF] mb-1 font-medium";

  return (
    <div className="flex flex-col w-full h-full">
      {/* SECTION 1 — Your Business Info */}
      <div className="border-b border-[#1F2937] mb-8 pb-8">
        <h3 className="text-[#3B82F6] text-xs font-bold tracking-widest uppercase mb-5">Your Business Info</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
          <div>
            <label className={labelClass}>Business Name</label>
            <input type="text" name="businessName" value={invoiceData.businessName} onChange={handleChange} placeholder="e.g. Acme Studio" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Business Email</label>
            <input type="email" name="businessEmail" value={invoiceData.businessEmail} onChange={handleChange} placeholder="e.g. hi@acmestudio.com" className={inputClass} />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Phone (Optional)</label>
            <input type="text" name="businessPhone" value={invoiceData.businessPhone} onChange={handleChange} placeholder="e.g. +234..." className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Address</label>
            <textarea name="businessAddress" value={invoiceData.businessAddress} onChange={handleChange} rows={2} placeholder="123 Creative Street, Lagos" className={inputClass}></textarea>
          </div>
        </div>

        <div className="mt-5">
          <label className={labelClass}>Business Logo (Optional)</label>
          <input type="file" accept="image/*" onChange={handleLogoUpload} className={inputClass} />
          {invoiceData.businessLogo && (
            <div className="mt-2">
              <img
                src={invoiceData.businessLogo}
                alt="Business logo preview"
                className="max-h-16 object-contain rounded-lg border border-[#374151]"
              />
            </div>
          )}
        </div>
      </div>

      {/* SECTION 2 — Client Info */}
      <div className="border-b border-[#1F2937] mb-8 pb-8">
        <h3 className="text-[#06B6D4] text-xs font-bold tracking-widest uppercase mb-5">Client Info</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
          <div>
            <label className={labelClass}>Client Name</label>
            <input type="text" name="clientName" value={invoiceData.clientName} onChange={handleChange} placeholder="e.g. Globex Corp" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Client Email</label>
            <input type="email" name="clientEmail" value={invoiceData.clientEmail} onChange={handleChange} placeholder="client@globex.com" className={inputClass} />
          </div>
        </div>
        <div>
          <label className={labelClass}>Client Address</label>
          <textarea name="clientAddress" value={invoiceData.clientAddress} onChange={handleChange} rows={2} placeholder="456 Corporate Ave, Abuja" className={inputClass}></textarea>
        </div>
      </div>

      {/* SECTION 3 — Invoice Details */}
      <div className="border-b border-[#1F2937] mb-8 pb-8">
        <h3 className="text-[#8B5CF6] text-xs font-bold tracking-widest uppercase mb-5">Invoice Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <label className={labelClass}>Invoice Number</label>
            <input type="text" name="invoiceNumber" value={invoiceData.invoiceNumber} onChange={handleChange} placeholder="INV-001" className={inputClass} />

            <div className="mt-5">
              <label className={labelClass}>Payment Status</label>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setInvoiceData(prev => ({ ...prev, paymentStatus: 'UNPAID' }))}
                  className={`flex-1 rounded-lg px-4 py-2 font-medium text-sm transition ${
                    invoiceData.paymentStatus === 'UNPAID'
                      ? 'bg-red-500 text-white'
                      : 'border border-red-300 text-red-400'
                  }`}
                >
                  UNPAID
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceData(prev => ({ ...prev, paymentStatus: 'PAID' }))}
                  className={`flex-1 rounded-lg px-4 py-2 font-medium text-sm transition ${
                    invoiceData.paymentStatus === 'PAID'
                      ? 'bg-green-500 text-white'
                      : 'border border-green-300 text-green-400'
                  }`}
                >
                  PAID
                </button>
              </div>
            </div>
          </div>
          <div>
            <label className={labelClass}>Currency</label>
            <div className="flex bg-[#1F2937] p-1 rounded-lg border border-[#374151] w-full mt-0.5">
              <button 
                type="button"
                onClick={() => setInvoiceData(prev => ({ ...prev, currency: 'NGN' }))}
                className={`flex-1 py-1.5 text-sm font-bold rounded-md transition-all ${invoiceData.currency === 'NGN' ? 'bg-[#3B82F6] text-white shadow' : 'text-[#9CA3AF] hover:text-white'}`}
              >
                NGN
              </button>
              <button 
                type="button"
                onClick={() => setInvoiceData(prev => ({ ...prev, currency: 'USD' }))}
                className={`flex-1 py-1.5 text-sm font-bold rounded-md transition-all ${invoiceData.currency === 'USD' ? 'bg-[#3B82F6] text-white shadow' : 'text-[#9CA3AF] hover:text-white'}`}
              >
                USD
              </button>
            </div>
          </div>
          <div>
            <label className={labelClass}>Invoice Date</label>
            <input type="date" name="invoiceDate" value={invoiceData.invoiceDate} onChange={handleChange} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Due Date</label>
            <input type="date" name="dueDate" value={invoiceData.dueDate} onChange={handleChange} className={inputClass} />
          </div>
        </div>
      </div>

      {/* SECTION 4 — Services / Items */}
      <div className="border-b border-[#1F2937] mb-8 pb-8">
        <h3 className="text-[#3B82F6] text-xs font-bold tracking-widest uppercase mb-5">Services / Items</h3>
        
        {/* Headers (Desktop only) */}
        <div className="hidden sm:grid sm:grid-cols-12 gap-3 mb-3 px-1">
          <div className="col-span-6 text-[#9CA3AF] text-xs font-medium uppercase tracking-wider">Description</div>
          <div className="col-span-2 text-[#9CA3AF] text-xs font-medium uppercase tracking-wider">Qty</div>
          <div className="col-span-2 text-[#9CA3AF] text-xs font-medium uppercase tracking-wider">Rate</div>
          <div className="col-span-2 text-[#9CA3AF] text-xs font-medium uppercase tracking-wider">Amount</div>
        </div>

        <div className="space-y-4 mb-5">
          {invoiceData.items.map((item, index) => (
            <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end sm:items-center bg-[#111827]/50 sm:bg-transparent p-4 sm:p-0 rounded-lg border border-[#1F2937] sm:border-none relative group">
              
              <div className="col-span-1 sm:col-span-6">
                <label className="sm:hidden block text-xs text-[#9CA3AF] mb-1">Description</label>
                <input 
                  type="text" 
                  value={item.description} 
                  onChange={(e) => handleItemChange(index, 'description', e.target.value)} 
                  placeholder="Service description..." 
                  className={inputClass} 
                />
              </div>

              <div className="col-span-1 sm:col-span-2">
                <label className="sm:hidden block text-xs text-[#9CA3AF] mb-1">Qty</label>
                <input 
                  type="number" 
                  min="1"
                  value={item.quantity} 
                  onChange={(e) => handleItemChange(index, 'quantity', e.target.value)} 
                  className={inputClass} 
                />
              </div>

              <div className="col-span-1 sm:col-span-2">
                <label className="sm:hidden block text-xs text-[#9CA3AF] mb-1">Rate</label>
                <input 
                  type="number" 
                  min="0"
                  value={item.rate} 
                  onChange={(e) => handleItemChange(index, 'rate', e.target.value)} 
                  className={inputClass} 
                />
              </div>

              <div className="flex items-center gap-3 col-span-1 sm:col-span-2">
                <div className="flex-1">
                  <label className="sm:hidden block text-xs text-[#9CA3AF] mb-1">Amount</label>
                  <div className="bg-[#111827] border border-[#374151] text-[#9CA3AF] rounded-lg px-3 py-2.5 w-full flex items-center pointer-events-none overflow-hidden text-ellipsis">
                     <span>{invoiceData.currency === 'USD' ? '$' : '₦'}</span>
                     <span className="ml-1 truncate">{Number(item.amount || 0).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}</span>
                  </div>
                </div>
                <div className="sm:absolute sm:right-[-40px] sm:top-1/2 sm:-translate-y-1/2 flex items-center justify-center -mt-[1px]">
                  <button 
                    type="button"
                    onClick={() => removeItem(index)}
                    className="w-10 h-10 sm:w-8 sm:h-8 flex items-center justify-center bg-red-500/10 sm:bg-transparent text-red-500 rounded-lg sm:opacity-0 sm:group-hover:opacity-100 hover:bg-red-500 hover:text-white transition-all duration-200"
                    title="Remove Item"
                  >
                    <svg className="w-5 h-5 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                    </svg>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <button 
          type="button"
          onClick={addItem}
          className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-[#1F2937] rounded-xl text-[#9CA3AF] font-medium hover:border-[#3B82F6] hover:text-[#3B82F6] hover:bg-[#3B82F6]/5 transition-all duration-200"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4"></path>
          </svg>
          Add Item
        </button>
      </div>

      {/* SECTION 5 — Additional Info */}
      <div>
        <h3 className="text-[#3B82F6] text-xs font-bold tracking-widest uppercase mb-5">Additional Info</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
          <div>
            <label className={labelClass}>Tax Rate (%)</label>
            <input 
              type="number" 
              name="taxRate" 
              min="0"
              max="100"
              value={invoiceData.taxRate} 
              onChange={handleChange} 
              placeholder="e.g. 7.5" 
              className={inputClass} 
            />
          </div>
        </div>

        <div className="mb-5">
          <h4 className="text-[#10B981] text-xs font-bold tracking-widest uppercase mb-5">PAYMENT DETAILS</h4>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <div>
              <label className={labelClass}>Bank Name</label>
              <input type="text" name="bankName" value={invoiceData.bankName} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Account Number</label>
              <input type="text" name="accountNumber" value={invoiceData.accountNumber} onChange={handleChange} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Account Name</label>
              <input type="text" name="accountName" value={invoiceData.accountName} onChange={handleChange} className={inputClass} />
            </div>
          </div>
        </div>

        <div>
          <label className={labelClass}>Notes / Payment Terms</label>
          <textarea 
            name="notes" 
            value={invoiceData.notes} 
            onChange={handleChange} 
            rows={3} 
            placeholder="Thank you for your business. Please make payment strictly to..." 
            className={inputClass} 
          ></textarea>
        </div>
      </div>

    </div>
  );
};

export default InvoiceForm;

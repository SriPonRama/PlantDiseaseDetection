import React, { useState } from 'react';

type Props = {
  product: any | null;
  open: boolean;
  onClose: () => void;
  onConfirm: (payload: any) => void;
};

export const CheckoutModal: React.FC<Props> = ({ product, open, onClose, onConfirm }) => {
  const [quantity, setQuantity] = useState(1);
  const [paymentMethod, setPaymentMethod] = useState<'upi'|'mobile'>('upi');
  const [upi, setUpi] = useState('');
  const [mobile, setMobile] = useState('');

  if (!open || !product) return null;

  const total = (product.price || 0) * quantity;

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96">
        <h2 className="text-xl font-bold">Checkout</h2>
        <p className="mt-2">{product.name} — ₹{product.price}</p>
        <div className="mt-4">
          <label className="block text-sm">Quantity</label>
          <input type="number" value={quantity} min={1} onChange={(e)=>setQuantity(Number(e.target.value))} className="w-full border rounded px-2 py-1" />
        </div>

        <div className="mt-3">
          <label className="block text-sm">Payment Method</label>
          <select value={paymentMethod} onChange={(e)=>setPaymentMethod(e.target.value as any)} className="w-full border rounded px-2 py-1">
            <option value="upi">UPI</option>
            <option value="mobile">Mobile (OTP)</option>
          </select>
        </div>

        {paymentMethod === 'upi' ? (
          <div className="mt-2">
            <label className="block text-sm">UPI ID</label>
            <input value={upi} onChange={(e)=>setUpi(e.target.value)} className="w-full border rounded px-2 py-1" />
          </div>
        ) : (
          <div className="mt-2">
            <label className="block text-sm">Mobile Number</label>
            <input value={mobile} onChange={(e)=>setMobile(e.target.value)} className="w-full border rounded px-2 py-1" />
          </div>
        )}

        <div className="mt-4 flex items-center justify-between">
          <div>
            <div className="text-sm text-gray-600">Total</div>
            <div className="font-bold text-lg">₹{total}</div>
          </div>
          <div className="flex space-x-2">
            <button onClick={onClose} className="px-3 py-1 border rounded">Cancel</button>
            <button onClick={()=>onConfirm({ product_id: product.id, quantity, payment_method: paymentMethod, upi_id: upi, mobile })} className="px-3 py-1 rounded bg-brand-600 text-white">Pay</button>
          </div>
        </div>
      </div>
    </div>
  );
};

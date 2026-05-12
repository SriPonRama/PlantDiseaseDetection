import React, { useEffect, useState } from 'react';
import { commerceService } from '@/lib/api';

type PurchaseItem = {
  id: number;
  product: {
    name: string;
    price: number;
  };
  price: number;
  quantity: number;
  transaction_id: string;
  payment_method: string;
  status: string;
  created_at: string;
};

const PurchaseHistory = () => {
  const [items, setItems] = useState<PurchaseItem[]>([]);

  useEffect(()=>{ fetchHistory(); },[]);

  const fetchHistory = async ()=>{
    try{
      const list = (await commerceService.purchases()) as PurchaseItem[];
      setItems(list);
    }catch(err){ }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Purchase History</h1>
      <div className="space-y-3">
        {items.map(i=> (
          <div key={i.id} className="p-3 border rounded flex items-center justify-between">
            <div>
              <div className="font-semibold">{i.product.name}</div>
              <div className="text-sm text-gray-600">Qty: {i.quantity} • ₹{i.price}</div>
            </div>
            <div className="text-right">
              <div className="text-sm">{i.status.toUpperCase()}</div>
              <div className="text-xs text-gray-500">{new Date(i.created_at).toLocaleString()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PurchaseHistory;

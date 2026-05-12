import React, { useEffect, useState } from 'react';
import { medicineService, commerceService } from '@/lib/api';
import { MedicineCard } from '@/components/MedicineCard';
import { CheckoutModal } from '@/components/CheckoutModal';

type Product = {
  id: number;
  name: string;
  price: number;
  image_url?: string;
  rating?: number;
  disease_name?: string;
  stock?: number;
  description?: string;
};

type PurchaseResponse = {
  status: string;
  transaction_id: string;
  amount: number;
  date: string;
  time: string;
};

const Medicines = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [selected, setSelected] = useState<Product | null>(null);
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(()=>{ fetchList(); },[]);

  const fetchList = async ()=>{
    try{
      const list = (await medicineService.list()) as Product[];
      setProducts(list);
    }catch(err:any){ setMessage(err?.message || 'Failed to load'); }
  }

  const onBuy = (p:Product)=>{ setSelected(p); setOpen(true); }
  const onClose = ()=>{ setOpen(false); setSelected(null); }

  const onConfirm = async (payload:any)=>{
    try{
      const res = (await commerceService.purchase(payload)) as PurchaseResponse;
      if(res.status === 'success'){
        setMessage(`Payment success: ${res.transaction_id}`);
      } else {
        setMessage('Payment failed');
      }
    }catch(err:any){ setMessage(err?.message || 'Payment error'); }
    onClose();
    fetchList();
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Medicines & Products</h1>
      {message && <div className="mb-4 text-sm text-green-700">{message}</div>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map(p=> (
          <MedicineCard key={p.id} product={p} onBuy={onBuy} />
        ))}
      </div>
      <CheckoutModal product={selected} open={open} onClose={onClose} onConfirm={onConfirm} />
    </div>
  );
}

export default Medicines;

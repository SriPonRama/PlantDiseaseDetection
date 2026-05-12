import React from 'react';
import { ShoppingCart } from 'lucide-react';

type Props = {
  product: any;
  onBuy: (product: any) => void;
};

export const MedicineCard: React.FC<Props> = ({ product, onBuy }) => {
  return (
    <div 
      onClick={() => onBuy(product)}
      className="border rounded-lg p-4 shadow-sm cursor-pointer hover:shadow-lg hover:scale-105 transition-all duration-200"
    >
      <img 
        src={product.image_url || '/placeholder.png'} 
        alt={product.name} 
        className="w-full h-40 object-cover rounded bg-gray-100" 
      />
      <h3 className="mt-3 font-semibold text-lg">{product.name}</h3>
      <p className="text-sm text-gray-600 mb-2">Treats: {product.disease_name}</p>
      <p className="text-xs text-gray-500 mb-3 line-clamp-2">{product.description}</p>
      <div className="flex items-center justify-between mt-3">
        <div>
          <div className="text-lg font-bold text-green-600">₹{product.price}</div>
          <div className="text-sm text-yellow-600">⭐ {product.rating ?? '—'}</div>
        </div>
        <button 
          onClick={(e) => { e.stopPropagation(); onBuy(product); }} 
          className="bg-brand-600 hover:bg-brand-700 text-white px-3 py-2 rounded flex items-center gap-1 transition"
        >
          <ShoppingCart size={16} />
          Buy
        </button>
      </div>
    </div>
  );
};

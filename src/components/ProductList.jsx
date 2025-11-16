import React, { useState } from 'react';
import ProductCard from './ProductCard';

const ProductList = ({ products, whatsappNumber }) => {
  const [filter, setFilter] = useState('semua');

  const filteredProducts = products.filter(p => {
    if (filter === 'semua') return true;
    return p.kategori === filter;
  });

  const getButtonClasses = (category) => {
    // Logika untuk styling tombol aktif dan non-aktif
    const baseClasses = "font-body font-medium py-2 px-6 rounded-full cursor-pointer transition-all duration-300";
    if (filter === category) {
      return `${baseClasses} bg-primary text-white shadow-md`; // Style untuk tombol aktif
    }
    return `${baseClasses} bg-white text-primary border-2 border-secondary hover:bg-secondary`; // Style untuk tombol non-aktif
  };

  return (
    <>
      <div className="flex justify-center flex-wrap gap-4 mb-10">
        <button onClick={() => setFilter('semua')} className={getButtonClasses('semua')}>
          Semua
        </button>
        <button onClick={() => setFilter('Kue Basah')} className={getButtonClasses('Kue Basah')}>
          Kue Basah
        </button>
        <button onClick={() => setFilter('Jajanan Pasar')} className={getButtonClasses('Jajanan Pasar')}>
          Jajanan Pasar
        </button>
        <button onClick={() => setFilter('Kue Kering')} className={getButtonClasses('Kue Kering')}>
          Kue Kering
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredProducts.length > 0 ? (
          filteredProducts.map(product => (
            <ProductCard 
              key={product.id} 
              product={product} 
              whatsappNumber={whatsappNumber} 
            />
          ))
        ) : (
          <p className="col-span-full text-center mt-5 text-gray-500">
            Belum ada produk untuk kategori ini.
          </p>
        )}
      </div>
    </>
  );
};

export default ProductList;
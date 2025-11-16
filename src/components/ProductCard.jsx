import React from 'react';
import { FaWhatsapp } from "react-icons/fa";

const ProductCard = ({ product, whatsappNumber }) => {
  const { nama, deskripsi, foto } = product;
  const pesanWA = encodeURIComponent(`Halo, saya tertarik untuk memesan *${nama}*.`);
  const linkWA = `https://api.whatsapp.com/send?phone=${whatsappNumber}&text=${pesanWA}`;

  return (
    // Diterjemahkan dari .product-card
    <div className="bg-white rounded-xl shadow-lg overflow-hidden transform hover:-translate-y-2 transition-transform duration-300 ease-in-out">
      <div className="card-image">
        <img src={foto} alt={nama} className="w-full h-56 object-cover" />
      </div>
      {/* Diterjemahkan dari .card-content */}
      <div className="p-6">
        <h3 className="font-heading text-2xl text-primary mb-2">{nama}</h3>
        <p className="font-body text-sm text-gray-700 h-20 mb-4">{deskripsi}</p>
        <a 
          href={linkWA} 
          target="_blank" 
          rel="noopener noreferrer" 
          // Diterjemahkan dari .btn-whatsapp
          className="w-full flex items-center justify-center space-x-2 bg-green-500 text-white font-medium py-3 px-4 rounded-lg hover:bg-green-600 transition-colors duration-300"
        >
          <FaWhatsapp size={20} />
          <span>Pesan Sekarang</span>
        </a>
      </div>
    </div>
  );
};

export default ProductCard;
import React from 'react';

const Footer = () => {
  return (
    <footer className="bg-primary text-secondary text-center py-8 mt-12">
      <p className="font-body">&copy; 2025 Almar Kitchen. Menjaga Kelezatan Resep Nusantara.</p>
      <div className="mt-5 flex flex-col items-center gap-2">
        <p className="mb-1 text-sm">Halaman ini dibuat oleh:</p>
        <a href="https://bit.ly/cobabantuin" target="_blank" rel="noopener noreferrer" className="flex items-center no-underline">
          <img src="https://bantuin.byethost11.com/logo.png" alt="Bantu.in Logo" className="h-10 mr-2" />
          <div className="flex flex-col items-start text-left">
            {/* INI BAGIAN YANG DIUBAH */}
            <span className="font-bold text-xl bg-gradient-to-r from-[#833ab4] via-[#2e60d1] to-[#F98B2A] bg-clip-text text-transparent">
              Bantu.in
            </span>
            <span className="text-xs text-gray-400 -mt-1">
              Solusi Jasa Digital
            </span>
          </div>
        </a>
      </div>
    </footer>
  );
};

export default Footer;
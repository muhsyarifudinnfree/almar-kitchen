import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
import { ref, onValue } from 'firebase/database';

import Hero from '../components/Hero';
import ProductList from '../components/ProductList';
import Footer from '../components/Footer';

const HomePage = () => {
  const [heroData, setHeroData] = useState({ title: 'Memuat...', subtitle: '' });
  const [products, setProducts] = useState([]);
  const [settings, setSettings] = useState({ bannerUrl: '', whatsappNumber: '' });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const heroRef = ref(db, 'hero');
    const productsRef = ref(db, 'products');
    const settingsRef = ref(db, 'settings');

    const fetchData = () => {
      onValue(heroRef, (snapshot) => snapshot.val() && setHeroData(snapshot.val()));
      onValue(productsRef, (snapshot) => {
        const data = snapshot.val();
        setProducts(data ? Object.keys(data).map(key => ({ id: key, ...data[key] })) : []);
      });
      onValue(settingsRef, (snapshot) => {
        snapshot.val() && setSettings(snapshot.val());
        setIsLoading(false); // Selesai loading setelah data terakhir didapat
      });
    };
    fetchData();
  }, []);

  if (isLoading) {
    return <div className="min-h-screen flex justify-center items-center font-body">Memuat data...</div>;
  }

  return (
    <div className="bg-bg-color text-text-dark font-body">
      <Hero
        title={heroData.title}
        subtitle={heroData.subtitle}
        bannerUrl={settings.bannerUrl}
      />
      <main className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-heading text-4xl md:text-5xl text-primary">Koleksi Kue Nusantara</h2>
            <p className="mt-3 max-w-2xl mx-auto text-lg text-gray-600">Jelajahi ragam kue legendaris kami, dari yang legit menggoda hingga gurih mempesona.</p>
          </div>
          <ProductList products={products} whatsappNumber={settings.whatsappNumber} />
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default HomePage;
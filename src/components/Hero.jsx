import React from 'react';

const Hero = ({ title, subtitle, bannerUrl }) => {
  const heroStyle = {
    backgroundImage: `linear-gradient(rgba(58, 42, 26, 0.7), rgba(58, 42, 26, 0.7)), url('${bannerUrl || '/default-banner.jpg'}')`,
  };

  return (
    <section 
      style={heroStyle}
      // Diterjemahkan dari #hero
      className="h-[70vh] bg-cover bg-center flex justify-center items-center text-center text-white"
    >
      <div className="px-4">
        <h1 className="font-heading text-5xl md:text-7xl lg:text-8xl mb-3" style={{ textShadow: '2px 2px 8px rgba(0,0,0,0.5)' }}>
          {title}
        </h1>
        <p className="font-body text-base md:text-lg lg:text-xl max-w-xl mx-auto">
          {subtitle}
        </p>
      </div>
    </section>
  );
};

export default Hero;
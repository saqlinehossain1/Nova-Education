import React, { useState, useEffect } from 'react';

const TransparentLogo = ({ src, alt, className, style, theme = 'dark' }) => {
  const [transparentSrc, setTransparentSrc] = useState(src);

  useEffect(() => {
    const img = new Image();
    img.src = src;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      
      // Convert background pixels to transparent based on theme
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        
        if (theme === 'dark') {
          // Strip near-black pixels
          if (r < 40 && g < 40 && b < 40) {
            data[i + 3] = 0;
          }
        } else {
          // Strip near-white pixels
          if (r > 235 && g > 235 && b > 235) {
            data[i + 3] = 0;
          }
        }
      }
      
      ctx.putImageData(imgData, 0, 0);
      setTransparentSrc(canvas.toDataURL());
    };
  }, [src, theme]);

  return (
    <img 
      src={transparentSrc} 
      alt={alt} 
      className={className} 
      style={{ 
        ...style, 
        display: 'block',
        maxWidth: '100%',
        height: 'auto'
      }} 
    />
  );
};

export default TransparentLogo;

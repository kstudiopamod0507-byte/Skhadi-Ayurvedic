import { useState } from 'react';
import { Product } from '../types';

interface ProductVisualProps {
  product: Product;
  className?: string;
  eager?: boolean;
}

export function ProductVisual({ product, className = '', eager = false }: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (product.image && !imgFailed) {
    return (
      <div
        className={`relative flex items-center justify-center bg-white overflow-hidden ${className}`}
      >
        <img
          src={product.image}
          alt={product.name}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-contain p-5 transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center bg-white overflow-hidden p-5 ${className}`}
    >
      <div className="w-full h-full flex items-center justify-center transition-transform duration-300 ease-out group-hover:scale-[1.04]">
        <StudioBottleSvg product={product} />
      </div>
    </div>
  );
}

function StudioBottleSvg({ product }: { product: Product }) {
  const variant = product.svgVariant;

  if (variant === 'saffron-night-cream') {
    return (
      <svg
        viewBox="0 0 320 320"
        className="w-full h-full max-w-[260px] max-h-[260px]"
        role="img"
        aria-label={product.name}
      >
        <defs>
          <linearGradient id="goldJarBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#9C732B" />
            <stop offset="28%" stopColor="#E6C97D" />
            <stop offset="55%" stopColor="#C89E4C" />
            <stop offset="85%" stopColor="#F0D894" />
            <stop offset="100%" stopColor="#8B6321" />
          </linearGradient>
          <linearGradient id="goldCap" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8E6622" />
            <stop offset="35%" stopColor="#EDD38A" />
            <stop offset="70%" stopColor="#B88D3D" />
            <stop offset="100%" stopColor="#7C5619" />
          </linearGradient>
          <radialGradient id="jarShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(28,25,23,0.16)" />
            <stop offset="100%" stopColor="rgba(28,25,23,0)" />
          </radialGradient>
        </defs>
        <ellipse cx="160" cy="274" rx="96" ry="14" fill="url(#jarShadow)" />
        {/* Jar Body */}
        <rect x="64" y="132" width="192" height="136" rx="18" fill="url(#goldJarBody)" />
        {/* Subtle Rim Shadow */}
        <rect x="64" y="132" width="192" height="10" fill="rgba(45,28,8,0.22)" />
        {/* Lid */}
        <rect x="62" y="76" width="196" height="58" rx="14" fill="url(#goldCap)" />
        <line x1="64" y1="130" x2="256" y2="130" stroke="#755015" strokeWidth="1.5" />
        {/* Label */}
        <rect
          x="82"
          y="156"
          width="156"
          height="90"
          rx="6"
          fill="#FAF6ED"
          stroke="#D7BF88"
          strokeWidth="1"
        />
        <text
          x="160"
          y="177"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="8.5"
          letterSpacing="2.2"
          fill="#8C6726"
          fontWeight="600"
        >
          SKHADI AYURVEDIC
        </text>
        <text
          x="160"
          y="200"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, serif"
          fontSize="20"
          fontWeight="700"
          fill="#1C1917"
        >
          Saffron
        </text>
        <text
          x="160"
          y="218"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, serif"
          fontSize="14.5"
          fontWeight="600"
          fill="#57534E"
        >
          Brightening Night Cream
        </text>
        <line x1="122" y1="227" x2="198" y2="227" stroke="#D4B87A" strokeWidth="1" />
        <text
          x="160"
          y="239"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="7.5"
          letterSpacing="1.2"
          fill="#78716C"
        >
          50G · 100% AYURVEDIC
        </text>
      </svg>
    );
  }

  if (variant === 'day-cream') {
    return (
      <svg
        viewBox="0 0 320 320"
        className="w-full h-full max-w-[260px] max-h-[260px]"
        role="img"
        aria-label={product.name}
      >
        <defs>
          <linearGradient id="peachBody" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#DFAD8F" />
            <stop offset="30%" stopColor="#FAD6C0" />
            <stop offset="62%" stopColor="#F0BDA0" />
            <stop offset="88%" stopColor="#FCE1CF" />
            <stop offset="100%" stopColor="#D39D7D" />
          </linearGradient>
          <linearGradient id="champagneCap" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B89763" />
            <stop offset="35%" stopColor="#F3E1BE" />
            <stop offset="70%" stopColor="#CFAF79" />
            <stop offset="100%" stopColor="#9C7C47" />
          </linearGradient>
          <radialGradient id="peachShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(28,25,23,0.14)" />
            <stop offset="100%" stopColor="rgba(28,25,23,0)" />
          </radialGradient>
        </defs>
        <ellipse cx="160" cy="272" rx="94" ry="13" fill="url(#peachShadow)" />
        <rect x="68" y="134" width="184" height="132" rx="22" fill="url(#peachBody)" />
        <rect x="68" y="134" width="184" height="8" fill="rgba(120,65,38,0.12)" />
        <rect x="72" y="82" width="176" height="54" rx="14" fill="url(#champagneCap)" />
        <rect
          x="86"
          y="158"
          width="148"
          height="84"
          rx="6"
          fill="#FFFDF9"
          stroke="#E5C8B5"
          strokeWidth="1"
        />
        <text
          x="160"
          y="179"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="8.5"
          letterSpacing="2.1"
          fill="#9E6242"
          fontWeight="600"
        >
          SKHADI AYURVEDIC
        </text>
        <text
          x="160"
          y="204"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, serif"
          fontSize="19"
          fontWeight="700"
          fill="#1C1917"
        >
          Day Saffron
        </text>
        <text
          x="160"
          y="222"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, serif"
          fontSize="16"
          fontWeight="600"
          fill="#57534E"
        >
          Face Cream
        </text>
        <text
          x="160"
          y="236"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="7.5"
          letterSpacing="1"
          fill="#8A6B5C"
        >
          DAILY RADIANCE · 50G
        </text>
      </svg>
    );
  }

  if (variant === 'saffron-body-cream') {
    return (
      <svg
        viewBox="0 0 320 320"
        className="w-full h-full max-w-[260px] max-h-[260px]"
        role="img"
        aria-label={product.name}
      >
        <defs>
          <linearGradient id="bodyGold" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#946D28" />
            <stop offset="25%" stopColor="#E9CC80" />
            <stop offset="55%" stopColor="#C19442" />
            <stop offset="85%" stopColor="#F2DA97" />
            <stop offset="100%" stopColor="#855E1C" />
          </linearGradient>
          <radialGradient id="bodyShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(28,25,23,0.16)" />
            <stop offset="100%" stopColor="rgba(28,25,23,0)" />
          </radialGradient>
        </defs>
        <ellipse cx="160" cy="282" rx="102" ry="14" fill="url(#bodyShadow)" />
        {/* Larger 120ML Gold Tub */}
        <rect x="58" y="108" width="204" height="168" rx="20" fill="url(#bodyGold)" />
        <rect x="58" y="108" width="204" height="10" fill="rgba(45,28,8,0.22)" />
        <rect x="56" y="60" width="208" height="50" rx="12" fill="url(#bodyGold)" />
        <line x1="58" y1="108" x2="262" y2="108" stroke="#6E4A12" strokeWidth="1.5" />
        <rect
          x="76"
          y="136"
          width="168"
          height="112"
          rx="6"
          fill="#FBF8F1"
          stroke="#D7BE82"
          strokeWidth="1"
        />
        <text
          x="160"
          y="160"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="8.5"
          letterSpacing="2.4"
          fill="#8C6726"
          fontWeight="600"
        >
          SKHADI AYURVEDIC
        </text>
        <text
          x="160"
          y="188"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, serif"
          fontSize="22"
          fontWeight="700"
          fill="#1C1917"
        >
          Saffron
        </text>
        <text
          x="160"
          y="209"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, serif"
          fontSize="18"
          fontWeight="600"
          fill="#3F3A36"
        >
          Body Cream
        </text>
        <line x1="112" y1="220" x2="208" y2="220" stroke="#D7BE82" strokeWidth="1" />
        <text
          x="160"
          y="236"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="10"
          fontWeight="700"
          letterSpacing="2"
          fill="#8C6726"
        >
          120ML
        </text>
      </svg>
    );
  }

  if (variant === 'sandalwood-pack') {
    return (
      <svg
        viewBox="0 0 320 320"
        className="w-full h-full max-w-[260px] max-h-[260px]"
        role="img"
        aria-label={product.name}
      >
        <defs>
          <linearGradient id="sandalwoodJar" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B88B58" />
            <stop offset="32%" stopColor="#E6C39A" />
            <stop offset="68%" stopColor="#C99D6B" />
            <stop offset="100%" stopColor="#9B6E3E" />
          </linearGradient>
          <linearGradient id="darkBronzeCap" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#3B2A1E" />
            <stop offset="40%" stopColor="#6D503C" />
            <stop offset="100%" stopColor="#2A1D14" />
          </linearGradient>
        </defs>
        <ellipse cx="160" cy="272" rx="90" ry="13" fill="rgba(28,25,23,0.12)" />
        <rect x="74" y="130" width="172" height="136" rx="18" fill="url(#sandalwoodJar)" />
        <rect x="70" y="78" width="180" height="54" rx="12" fill="url(#darkBronzeCap)" />
        <rect x="90" y="154" width="140" height="88" rx="4" fill="#FCF9F2" />
        <text
          x="160"
          y="176"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="8"
          letterSpacing="2"
          fill="#8C632F"
          fontWeight="600"
        >
          SKHADI AYURVEDIC
        </text>
        <text
          x="160"
          y="200"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, serif"
          fontSize="17"
          fontWeight="700"
          fill="#1C1917"
        >
          Sandalwood &amp;
        </text>
        <text
          x="160"
          y="218"
          textAnchor="middle"
          fontFamily="Cormorant Garamond, serif"
          fontSize="16"
          fontWeight="600"
          fill="#44403C"
        >
          Turmeric Ubtan
        </text>
        <text
          x="160"
          y="233"
          textAnchor="middle"
          fontFamily="Plus Jakarta Sans, sans-serif"
          fontSize="7.5"
          fill="#78716C"
        >
          HERBAL GLOW MASK · 100G
        </text>
      </svg>
    );
  }

  // Default / Neem & Aloe Botanical Mist tall frosted bottle
  return (
    <svg
      viewBox="0 0 320 320"
      className="w-full h-full max-w-[260px] max-h-[260px]"
      role="img"
      aria-label={product.name}
    >
      <defs>
        <linearGradient id="sageBottle" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#6D866F" />
          <stop offset="32%" stopColor="#A8BEA9" />
          <stop offset="68%" stopColor="#819A82" />
          <stop offset="100%" stopColor="#566D58" />
        </linearGradient>
        <linearGradient id="mistGold" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#9A732E" />
          <stop offset="45%" stopColor="#E6C97D" />
          <stop offset="100%" stopColor="#7F5C21" />
        </linearGradient>
      </defs>
      <ellipse cx="160" cy="282" rx="64" ry="11" fill="rgba(28,25,23,0.12)" />
      {/* Mist Cap & Collar */}
      <rect x="138" y="42" width="44" height="44" rx="6" fill="url(#mistGold)" />
      <rect x="132" y="84" width="56" height="14" rx="3" fill="#B58E44" />
      {/* Bottle Shoulder & Body */}
      <path
        d="M132 98 C110 108 102 122 102 142 L102 266 C102 274 108 280 116 280 L204 280 C212 280 218 274 218 266 L218 142 C218 122 210 108 188 98 Z"
        fill="url(#sageBottle)"
      />
      <rect x="112" y="140" width="96" height="114" rx="4" fill="#FCFBF7" />
      <text
        x="160"
        y="163"
        textAnchor="middle"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="7.5"
        letterSpacing="1.8"
        fill="#4E6B52"
        fontWeight="600"
      >
        SKHADI
      </text>
      <text
        x="160"
        y="190"
        textAnchor="middle"
        fontFamily="Cormorant Garamond, serif"
        fontSize="17"
        fontWeight="700"
        fill="#1C1917"
      >
        Aloe &amp; Neem
      </text>
      <text
        x="160"
        y="210"
        textAnchor="middle"
        fontFamily="Cormorant Garamond, serif"
        fontSize="15"
        fontWeight="600"
        fill="#44403C"
      >
        Botanical Mist
      </text>
      <line x1="130" y1="222" x2="190" y2="222" stroke="#C5D4C6" strokeWidth="1" />
      <text
        x="160"
        y="238"
        textAnchor="middle"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="7.5"
        fill="#78716C"
      >
        100ML · HYDROSOL
      </text>
    </svg>
  );
}

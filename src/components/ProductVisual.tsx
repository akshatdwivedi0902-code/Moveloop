import React, { useState } from 'react';
import {
  Armchair,
  Bike,
  BookOpen,
  LampDesk,
  Package,
  UtensilsCrossed,
  WashingMachine,
} from 'lucide-react';
import { ProductCategory, ProductVisualKey } from '../types/moveloop';

interface ProductVisualProps {
  imageUrl?: string;
  visualKey: ProductVisualKey;
  category: ProductCategory;
  alt: string;
  className?: string;
}

const CategoryFallbackIcon: Record<ProductCategory, React.FC<{ className?: string }>> = {
  Furniture: Armchair,
  Electronics: LampDesk,
  'Academic materials': BookOpen,
  'Kitchen essentials': UtensilsCrossed,
  Bicycles: Bike,
  'Daily living essentials': WashingMachine,
  'Storage and organisation': Package,
};

function renderStudioIllustration(visualKey: ProductVisualKey, category: ProductCategory) {
  switch (visualKey) {
    case 'chair':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="152" rx="52" ry="9" fill="#DCE9DF" />
          <path d="M90 36C90 30 96 26 120 26C144 26 150 30 150 36V88C150 93 145 96 120 96C95 96 90 93 90 88V36Z" fill="#164B3E" />
          <path d="M96 34H144V86H96V34Z" fill="#236454" opacity="0.5" />
          <rect x="82" y="96" width="76" height="14" rx="7" fill="#102A23" />
          <path d="M78 72H88V98H78V72Z" fill="#2C5D50" />
          <path d="M152 72H162V98H152V72Z" fill="#2C5D50" />
          <rect x="116" y="110" width="8" height="24" fill="#375148" />
          <path d="M120 134L86 148M120 134L154 148M120 134V151" stroke="#243B34" strokeWidth="5" strokeLinecap="round" />
          <circle cx="84" cy="150" r="4" fill="#164B3E" />
          <circle cx="156" cy="150" r="4" fill="#164B3E" />
          <circle cx="120" cy="152" r="4" fill="#164B3E" />
        </svg>
      );
    case 'bookshelf':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="158" rx="56" ry="8" fill="#DCE9DF" />
          <rect x="74" y="24" width="92" height="130" rx="4" fill="#B58458" />
          <rect x="80" y="30" width="80" height="26" fill="#F6F7F1" />
          <rect x="80" y="61" width="80" height="26" fill="#F6F7F1" />
          <rect x="80" y="92" width="80" height="26" fill="#F6F7F1" />
          <rect x="80" y="123" width="80" height="25" fill="#F6F7F1" />
          <rect x="85" y="35" width="9" height="21" rx="1" fill="#164B3E" />
          <rect x="96" y="38" width="8" height="18" rx="1" fill="#D7F28D" />
          <rect x="106" y="34" width="10" height="22" rx="1" fill="#3B7A69" />
          <rect x="132" y="67" width="22" height="20" rx="2" fill="#DCE9DF" stroke="#164B3E" strokeWidth="1.5" />
          <rect x="86" y="96" width="12" height="22" rx="1" fill="#164B3E" />
          <rect x="100" y="99" width="10" height="19" rx="1" fill="#8FB8A5" />
        </svg>
      );
    case 'mattress':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="144" rx="82" ry="12" fill="#DCE9DF" />
          <path d="M40 86L96 58L200 84L144 114L40 86Z" fill="#FFFFFF" stroke="#164B3E" strokeWidth="2" />
          <path d="M40 86L144 114V136L40 108V86Z" fill="#DCE9DF" stroke="#164B3E" strokeWidth="2" />
          <path d="M144 114L200 84V106L144 136V114Z" fill="#C4DACB" stroke="#164B3E" strokeWidth="2" />
          <path d="M68 74L102 60L128 69L94 84L68 74Z" fill="#D7F28D" stroke="#164B3E" strokeWidth="1.5" />
          <path d="M74 96L128 111" stroke="#164B3E" strokeWidth="1.5" strokeDasharray="4 4" />
        </svg>
      );
    case 'lamp':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="152" rx="46" ry="8" fill="#DCE9DF" />
          <ellipse cx="102" cy="146" rx="26" ry="7" fill="#164B3E" />
          <path d="M102 144L84 94L126 52" stroke="#244E42" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="84" cy="94" r="5" fill="#D7F28D" stroke="#164B3E" strokeWidth="2" />
          <path d="M122 46L158 64L144 82L116 60L122 46Z" fill="#164B3E" />
          <path d="M146 78L178 134H114L142 78Z" fill="#D7F28D" opacity="0.45" />
          <circle cx="144" cy="70" r="6" fill="#D7F28D" />
        </svg>
      );
    case 'induction':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="146" rx="68" ry="10" fill="#DCE9DF" />
          <rect x="58" y="64" width="124" height="78" rx="10" fill="#182B25" />
          <rect x="66" y="70" width="108" height="54" rx="6" fill="#233D35" />
          <circle cx="120" cy="96" r="20" stroke="#D7F28D" strokeWidth="2.5" strokeDasharray="6 3" />
          <circle cx="120" cy="96" r="10" stroke="#DCE9DF" strokeWidth="1.5" />
          <rect x="82" y="130" width="20" height="6" rx="2" fill="#D7F28D" />
          <circle cx="118" cy="133" r="3" fill="#DCE9DF" />
          <circle cx="132" cy="133" r="3" fill="#DCE9DF" />
          <circle cx="146" cy="133" r="3" fill="#DCE9DF" />
        </svg>
      );
    case 'kettle':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="150" rx="50" ry="8" fill="#DCE9DF" />
          <rect x="82" y="136" width="76" height="10" rx="4" fill="#164B3E" />
          <path d="M84 58H146L154 136H78L84 58Z" fill="#E6ECE7" stroke="#164B3E" strokeWidth="2.5" />
          <path d="M84 58L70 64L80 76" fill="#E6ECE7" stroke="#164B3E" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M148 68C166 68 170 116 152 120" stroke="#164B3E" strokeWidth="7" strokeLinecap="round" />
          <rect x="92" y="48" width="46" height="10" rx="4" fill="#164B3E" />
          <rect x="110" y="42" width="12" height="6" rx="2" fill="#D7F28D" />
          <rect x="108" y="76" width="6" height="40" rx="3" fill="#164B3E" opacity="0.35" />
        </svg>
      );
    case 'fan':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="156" rx="42" ry="8" fill="#DCE9DF" />
          <ellipse cx="120" cy="150" rx="32" ry="7" fill="#164B3E" />
          <rect x="116" y="96" width="8" height="52" fill="#2A5B4E" />
          <circle cx="120" cy="70" r="40" fill="#FFFFFF" stroke="#164B3E" strokeWidth="3" />
          <circle cx="120" cy="70" r="32" stroke="#DCE9DF" strokeWidth="1.5" />
          <path d="M120 70C120 50 134 42 140 50C146 58 134 68 120 70Z" fill="#164B3E" opacity="0.8" />
          <path d="M120 70C140 72 146 86 138 92C130 98 122 84 120 70Z" fill="#164B3E" opacity="0.8" />
          <path d="M120 70C102 80 90 70 94 60C98 50 110 60 120 70Z" fill="#164B3E" opacity="0.8" />
          <circle cx="120" cy="70" r="8" fill="#D7F28D" stroke="#164B3E" strokeWidth="2" />
        </svg>
      );
    case 'extension':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="144" rx="70" ry="10" fill="#DCE9DF" />
          <path d="M40 112C34 90 54 78 68 92" stroke="#164B3E" strokeWidth="5" strokeLinecap="round" />
          <rect x="58" y="84" width="128" height="44" rx="10" fill="#FFFFFF" stroke="#164B3E" strokeWidth="2.5" />
          <rect x="70" y="96" width="14" height="20" rx="3" fill="#D7F28D" stroke="#164B3E" strokeWidth="1.5" />
          {[96, 118, 140, 162].map((x) => (
            <g key={x}>
              <circle cx={x} cy="106" r="8" fill="#F6F7F1" stroke="#164B3E" strokeWidth="1.5" />
              <circle cx={x - 3} cy="106" r="1.5" fill="#164B3E" />
              <circle cx={x + 3} cy="106" r="1.5" fill="#164B3E" />
            </g>
          ))}
        </svg>
      );
    case 'textbooks':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="68" ry="10" fill="#DCE9DF" />
          <rect x="64" y="114" width="112" height="24" rx="3" fill="#164B3E" />
          <rect x="70" y="118" width="98" height="16" fill="#F6F7F1" />
          <rect x="68" y="88" width="104" height="24" rx="3" fill="#2D6A5B" />
          <rect x="74" y="92" width="92" height="16" fill="#DCE9DF" />
          <rect x="74" y="62" width="92" height="24" rx="3" fill="#D7F28D" stroke="#164B3E" strokeWidth="2" />
          <path d="M90 74H142" stroke="#164B3E" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'calculator':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="44" ry="8" fill="#DCE9DF" />
          <rect x="82" y="28" width="76" height="120" rx="10" fill="#162B24" />
          <rect x="92" y="38" width="56" height="26" rx="4" fill="#DCE9DF" />
          <path d="M100 54H138" stroke="#164B3E" strokeWidth="2.5" strokeLinecap="round" />
          {[76, 94, 112, 130].map((y) =>
            [94, 110, 126, 142].map((x) => (
              <rect
                key={`${x}-${y}`}
                x={x - 5}
                y={y}
                width="10"
                height="10"
                rx="2"
                fill={y === 130 && x === 142 ? '#D7F28D' : '#2C4A40'}
              />
            )),
          )}
        </svg>
      );
    case 'organizer':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="150" rx="64" ry="9" fill="#DCE9DF" />
          <rect x="58" y="36" width="124" height="74" rx="4" fill="#FFFFFF" stroke="#164B3E" strokeWidth="3" />
          <path d="M74 58H142M74 74H120" stroke="#DCE9DF" strokeWidth="4" strokeLinecap="round" />
          <rect x="132" y="96" width="44" height="44" rx="6" fill="#164B3E" />
          <rect x="140" y="78" width="6" height="22" rx="2" fill="#D7F28D" />
          <rect x="150" y="72" width="6" height="28" rx="2" fill="#DCE9DF" />
          <rect x="160" y="82" width="6" height="18" rx="2" fill="#8EC3AD" />
        </svg>
      );
    case 'cooker':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="66" ry="10" fill="#DCE9DF" />
          <path d="M68 78H154L148 134C147 138 143 140 111 140C79 140 75 138 74 134L68 78Z" fill="#243B34" stroke="#164B3E" strokeWidth="2" />
          <rect x="64" y="68" width="94" height="10" rx="4" fill="#DCE9DF" stroke="#164B3E" strokeWidth="2" />
          <rect x="154" y="74" width="32" height="10" rx="5" fill="#164B3E" />
          <rect x="106" y="54" width="10" height="14" rx="3" fill="#D7F28D" stroke="#164B3E" strokeWidth="1.5" />
        </svg>
      );
    case 'tiffin':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="150" rx="58" ry="9" fill="#DCE9DF" />
          <rect x="72" y="42" width="34" height="102" rx="8" fill="#DCE9DF" stroke="#164B3E" strokeWidth="2.5" />
          <rect x="78" y="34" width="22" height="10" rx="3" fill="#164B3E" />
          <rect x="118" y="74" width="52" height="22" rx="4" fill="#FFFFFF" stroke="#164B3E" strokeWidth="2" />
          <rect x="118" y="98" width="52" height="22" rx="4" fill="#D7F28D" stroke="#164B3E" strokeWidth="2" />
          <rect x="118" y="122" width="52" height="22" rx="4" fill="#164B3E" />
        </svg>
      );
    case 'dinnerware':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="64" ry="10" fill="#DCE9DF" />
          <circle cx="106" cy="96" r="42" fill="#FFFFFF" stroke="#164B3E" strokeWidth="2.5" />
          <circle cx="106" cy="96" r="28" stroke="#DCE9DF" strokeWidth="2" />
          <path d="M148 94H182C182 114 174 124 165 124C156 124 148 114 148 94Z" fill="#D7F28D" stroke="#164B3E" strokeWidth="2" />
          <rect x="150" y="64" width="24" height="24" rx="4" fill="#164B3E" />
        </svg>
      );
    case 'bicycle_sport':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="148" rx="78" ry="8" fill="#DCE9DF" />
          <circle cx="70" cy="116" r="28" stroke="#164B3E" strokeWidth="4.5" />
          <circle cx="170" cy="116" r="28" stroke="#164B3E" strokeWidth="4.5" />
          <path d="M70 116L106 72H148L170 116M106 72L120 116H70M148 72L120 116" stroke="#28705E" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M98 64H114" stroke="#164B3E" strokeWidth="5" strokeLinecap="round" />
          <path d="M144 62H158L164 70" stroke="#164B3E" strokeWidth="4" strokeLinecap="round" />
          <circle cx="120" cy="116" r="7" fill="#D7F28D" stroke="#164B3E" strokeWidth="2" />
        </svg>
      );
    case 'drying_stand':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="68" ry="8" fill="#DCE9DF" />
          <path d="M62 146L96 86M178 146L144 86" stroke="#164B3E" strokeWidth="4" strokeLinecap="round" />
          <path d="M52 74H188L172 90H68L52 74Z" fill="#DCE9DF" stroke="#164B3E" strokeWidth="2.5" />
          <path d="M76 74V90M96 74V90M116 74V90M136 74V90M156 74V90" stroke="#164B3E" strokeWidth="1.5" />
        </svg>
      );
    case 'yoga_mat':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="144" rx="70" ry="10" fill="#DCE9DF" />
          <rect x="64" y="82" width="114" height="44" rx="22" fill="#164B3E" />
          <circle cx="174" cy="104" r="22" fill="#D7F28D" stroke="#164B3E" strokeWidth="3" />
          <circle cx="174" cy="104" r="10" fill="#164B3E" />
          <rect x="96" y="80" width="12" height="48" rx="4" fill="#DCE9DF" />
        </svg>
      );
    case 'guitar':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="44" ry="8" fill="#DCE9DF" />
          <path d="M120 72C102 72 92 84 96 98C88 106 84 122 94 134C102 144 138 144 146 134C156 122 152 106 144 98C148 84 138 72 120 72Z" fill="#C48F5A" stroke="#164B3E" strokeWidth="2.5" />
          <circle cx="120" cy="106" r="10" fill="#164B3E" />
          <rect x="116" y="30" width="8" height="46" fill="#2F241D" />
          <rect x="113" y="22" width="14" height="12" rx="2" fill="#164B3E" />
        </svg>
      );
    case 'shoe_rack':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="154" rx="54" ry="8" fill="#DCE9DF" />
          <rect x="78" y="32" width="84" height="118" rx="6" fill="#DCE9DF" stroke="#164B3E" strokeWidth="2.5" />
          {[56, 78, 100, 122].map((y) => (
            <line key={y} x1="78" y1={y} x2="162" y2={y} stroke="#164B3E" strokeWidth="2" />
          ))}
          <path d="M120 32V150" stroke="#164B3E" strokeWidth="1.5" strokeDasharray="3 3" />
        </svg>
      );
    case 'storage_crates':
      return (
        <svg viewBox="0 0 240 180" className="w-4/5 h-4/5" fill="none" aria-hidden="true">
          <ellipse cx="120" cy="150" rx="68" ry="9" fill="#DCE9DF" />
          <rect x="64" y="100" width="112" height="42" rx="6" fill="#164B3E" />
          <rect x="72" y="64" width="96" height="36" rx="6" fill="#DCE9DF" stroke="#164B3E" strokeWidth="2" />
          <rect x="82" y="36" width="76" height="28" rx="5" fill="#D7F28D" stroke="#164B3E" strokeWidth="2" />
          <rect x="108" y="114" width="24" height="6" rx="3" fill="#D7F28D" />
          <rect x="108" y="78" width="24" height="6" rx="3" fill="#164B3E" />
        </svg>
      );
    default: {
      const Icon = CategoryFallbackIcon[category] || Package;
      return (
        <div className="flex flex-col items-center justify-center gap-2 text-[#164B3E]/70">
          <Icon className="w-12 h-12 stroke-[1.5]" />
        </div>
      );
    }
  }
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  imageUrl,
  visualKey,
  category,
  alt,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);

  if (imageUrl && !imgError) {
    return (
      <div className={`relative overflow-hidden bg-[#EEF3ED] ${className}`}>
        <img
          src={imageUrl}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#F1F5EE] to-[#E2ECE3] flex items-center justify-center ${className}`}
      role="img"
      aria-label={alt}
    >
      {renderStudioIllustration(visualKey, category)}
    </div>
  );
};

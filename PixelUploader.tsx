import React, { useRef } from 'react';
import { PixelButton } from './PixelButton';

interface PixelUploaderProps {
  label: string;
  image: string | null;
  onImageSelect: (file: File, base64: string) => void;
  className?: string; // Allow external styling/positioning
}

export const PixelUploader: React.FC<PixelUploaderProps> = ({ 
  label, 
  image, 
  onImageSelect,
  className = ''
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onImageSelect(file, reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
      className={`
        pixel-card p-2 md:p-4 flex flex-col items-center gap-2 md:gap-3 
        w-full md:w-80 h-auto transition-all duration-300 relative
        ${className}
      `}
    >
      <div className="bg-[#432818] text-[#FFE6A7] px-2 py-0.5 md:py-1 absolute -top-3 md:-top-4 text-xs md:text-lg font-bold z-10">
        {label}
      </div>

      <div 
        className="w-full h-24 md:h-48 border-4 border-[#432818] border-dashed bg-white/50 flex items-center justify-center overflow-hidden cursor-pointer hover:bg-white/70 transition-colors"
        onClick={handleTriggerUpload}
      >
        {image ? (
          <img src={image} alt={label} className="w-full h-full object-cover" />
        ) : (
          <div className="text-center p-2 text-[#432818]/60">
             <div className="text-2xl md:text-4xl mb-1 md:mb-2">📷</div>
             <p className="text-[10px] md:text-sm">CLICK TO UPLOAD</p>
          </div>
        )}
      </div>

      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />

      <div className="w-full flex justify-center">
        <PixelButton onClick={handleTriggerUpload} className="w-full text-xs md:text-sm py-1 md:py-2">
          SELECT
        </PixelButton>
      </div>
    </div>
  );
};
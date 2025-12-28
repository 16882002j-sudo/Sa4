import React from 'react';

interface PixelButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
}

export const PixelButton: React.FC<PixelButtonProps> = ({ 
  children, 
  className = '', 
  variant = 'primary', 
  ...props 
}) => {
  const bgColors = {
    primary: 'bg-[#BB9457] hover:bg-[#a88248]',
    secondary: 'bg-[#99D98C] hover:bg-[#86c47b]',
    danger: 'bg-[#FF9B85] hover:bg-[#e88a74]',
  };

  return (
    <button
      className={`pixel-btn px-4 py-2 ${bgColors[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
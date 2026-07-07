import React from 'react';

function Button({ 
  label, 
  onClick, 
  type = 'button', 
  disabled = false, 
  className = '', 
  children,
  ...props 
}) {
  // Support both 'label' prop and children
  const buttonText = children || label;
  
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className || `
        rounded-md
        border
        border-slate-300
        bg-slate-50
        px-4
        py-2
        text-sm
        font-medium
        text-slate-900
        hover:bg-slate-100
        transition
      `}
      {...props}
    >
      {buttonText}
    </button>
  );
}

export default Button;
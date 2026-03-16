import React from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import './Checkbox.css';

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  disabled?: boolean;
  color?: string;
  className?: string;
}

export const Checkbox: React.FC<CheckboxProps> = ({
  checked,
  onChange,
  label,
  disabled = false,
  color,
  className = '',
}) => {
  return (
    <label className={`checkbox ${disabled ? 'checkbox--disabled' : ''} ${className}`}>
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        className={`checkbox__box ${checked ? 'checkbox__box--checked' : ''}`}
        style={checked && color ? { backgroundColor: color, borderColor: color } : undefined}
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
      >
        <motion.span
          initial={false}
          animate={{ scale: checked ? 1 : 0, opacity: checked ? 1 : 0 }}
          transition={{ duration: 0.15 }}
          className="checkbox__check"
        >
          <Check size={12} strokeWidth={3} />
        </motion.span>
      </button>
      {label && <span className="checkbox__label">{label}</span>}
    </label>
  );
};

import React from 'react';
import { motion } from 'framer-motion';
import './Button.css';

export type ButtonVariant = 'default' | 'primary' | 'danger' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  iconOnly?: boolean;
  icon?: React.ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'default',
  size = 'md',
  iconOnly = false,
  icon,
  loading = false,
  fullWidth = false,
  children,
  disabled,
  className = '',
  ...props
}) => {
  return (
    <motion.button
      whileHover={{ scale: disabled ? 1 : 1.02 }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      transition={{ duration: 0.15 }}
      className={`btn btn--${variant} btn--${size} ${iconOnly ? 'btn--icon-only' : ''} ${fullWidth ? 'btn--full' : ''} ${loading ? 'btn--loading' : ''} ${className}`}
      disabled={disabled || loading}
      {...(props as any)}
    >
      {loading && <span className="btn__spinner" />}
      {icon && <span className="btn__icon">{icon}</span>}
      {!iconOnly && children}
    </motion.button>
  );
};

// Text Button variant (link-style)
export type TextButtonColor = 'default' | 'dark' | 'light';

interface TextButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  color?: TextButtonColor;
  size?: ButtonSize;
  icon?: React.ReactNode;
}

export const TextButton: React.FC<TextButtonProps> = ({
  color = 'default',
  size = 'md',
  icon,
  children,
  className = '',
  ...props
}) => {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      transition={{ duration: 0.15 }}
      className={`text-btn text-btn--${color} text-btn--${size} ${className}`}
      {...(props as any)}
    >
      {icon && <span className="text-btn__icon">{icon}</span>}
      {children}
    </motion.button>
  );
};

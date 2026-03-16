import React from 'react';
import { motion } from 'framer-motion';
import './Tabs.css';

interface Tab {
  key: string;
  label: string;
  icon?: React.ReactNode;
}

interface TabsProps {
  tabs: Tab[];
  activeKey: string;
  onChange: (key: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeKey,
  onChange,
  className = '',
}) => {
  return (
    <div className={`tabs ${className}`}>
      {tabs.map(tab => (
        <button
          key={tab.key}
          type="button"
          className={`tabs__item ${tab.key === activeKey ? 'tabs__item--active' : ''}`}
          onClick={() => onChange(tab.key)}
        >
          {tab.icon && <span className="tabs__icon">{tab.icon}</span>}
          {tab.label}
          {tab.key === activeKey && (
            <motion.span
              className="tabs__indicator"
              layoutId="tabIndicator"
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            />
          )}
        </button>
      ))}
    </div>
  );
};

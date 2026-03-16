import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import './Breadcrumbs.css';

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, className = '' }) => {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Breadcrumb" className={`breadcrumbs ${className}`}>
      {items.map((item, i) => {
        const isLast = i === items.length - 1;
        return (
          <React.Fragment key={i}>
            {i > 0 && (
              <span className="breadcrumbs__sep" aria-hidden>
                <ChevronRight size={14} />
              </span>
            )}
            {isLast ? (
              <span className="breadcrumbs__current">{item.label}</span>
            ) : item.href ? (
              <Link className="breadcrumbs__link" to={item.href}>
                {item.label}
              </Link>
            ) : (
              <span className="breadcrumbs__current">{item.label}</span>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

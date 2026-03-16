import React from 'react';
import './Skeleton.css';

interface SkeletonProps {
  width?: string | number;
  height?: string | number;
  borderRadius?: string;
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  borderRadius = 'var(--radius-md)',
  className = '',
}) => {
  return (
    <div
      className={`skeleton ${className}`}
      style={{ width, height, borderRadius }}
    />
  );
};

// Table skeleton for list pages
export const TableSkeleton: React.FC<{ rows?: number; cols?: number }> = ({
  rows = 5,
  cols = 4,
}) => {
  const gridStyle = { gridTemplateColumns: `repeat(${cols}, 1fr)` };
  return (
    <div className="skeleton-table">
      <div className="skeleton-table__header" style={gridStyle}>
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} height={14} width="80%" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="skeleton-table__row" style={gridStyle}>
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} height={14} width={`${60 + (c % 3) * 15}%`} />
          ))}
        </div>
      ))}
    </div>
  );
};

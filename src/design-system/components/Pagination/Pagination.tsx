import React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import './Pagination.css';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalCount?: number;
  onPageChange: (page: number) => void;
  pageSize?: number;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalCount,
  onPageChange,
  pageSize,
  onPageSizeChange,
  pageSizeOptions = [5, 10, 20, 50],
  className = '',
}) => {
  const getPages = () => {
    const pages: (number | '...')[] = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');
      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  // Calculate showing range
  const from = totalPages > 0 && pageSize ? (currentPage - 1) * pageSize + 1 : 0;
  const to = pageSize ? Math.min(currentPage * pageSize, totalCount ?? currentPage * pageSize) : 0;

  return (
    <div className={`pagination ${className}`}>
      {/* Left: info text */}
      <div className="pagination__info">
        {totalCount !== undefined && pageSize ? (
          <span>Showing <strong>{from}</strong>-<strong>{to}</strong> of <strong>{totalCount}</strong></span>
        ) : (
          <span>Page {currentPage} of {totalPages}</span>
        )}
      </div>

      {/* Center: page buttons */}
      <div className="pagination__pages">
        <button
          type="button"
          className="pagination__btn"
          disabled={currentPage === 1}
          onClick={() => onPageChange(1)}
          title="First page"
        >
          <ChevronsLeft size={14} />
        </button>
        <button
          type="button"
          className="pagination__btn"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          title="Previous page"
        >
          <ChevronLeft size={14} />
        </button>
        {getPages().map((page, i) =>
          page === '...' ? (
            <span key={`dots-${i}`} className="pagination__dots">...</span>
          ) : (
            <button
              key={page}
              type="button"
              className={`pagination__btn pagination__btn--page ${page === currentPage ? 'pagination__btn--active' : ''}`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          )
        )}
        <button
          type="button"
          className="pagination__btn"
          disabled={currentPage === totalPages || totalPages === 0}
          onClick={() => onPageChange(currentPage + 1)}
          title="Next page"
        >
          <ChevronRight size={14} />
        </button>
        <button
          type="button"
          className="pagination__btn"
          disabled={currentPage === totalPages || totalPages === 0}
          onClick={() => onPageChange(totalPages)}
          title="Last page"
        >
          <ChevronsRight size={14} />
        </button>
      </div>

      {/* Right: page size */}
      {pageSize !== undefined && onPageSizeChange && (
        <div className="pagination__size">
          <select
            className="pagination__size-select"
            value={pageSize}
            onChange={e => onPageSizeChange(Number(e.target.value))}
          >
            {pageSizeOptions.map(opt => (
              <option key={opt} value={opt}>{opt} / page</option>
            ))}
          </select>
        </div>
      )}
    </div>
  );
};

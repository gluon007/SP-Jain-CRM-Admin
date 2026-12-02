import type { ReactNode } from 'react';
import { PAGE_SIZE_OPTIONS } from '../../hooks/usePagination';
import { Button } from './Button';

interface PaginationFooterProps {
  summary: string;
  page: number;
  totalPages: number;
  pageSize?: number;
  pageSizeOptions?: readonly number[];
  placement?: 'top' | 'bottom';
  children?: ReactNode;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange?: (nextSize: number) => void;
}

export function PaginationFooter({
  summary,
  page,
  totalPages,
  pageSize,
  pageSizeOptions = PAGE_SIZE_OPTIONS,
  placement = 'top',
  children,
  onPageChange,
  onPageSizeChange,
}: PaginationFooterProps) {
  const safePage = Math.min(page, totalPages);
  const barClass =
    placement === 'top' ? 'table-pagination-bar pagination-foot' : 'panel-foot pagination-foot';

  return (
    <div className={barClass}>
      <div className="pagination-left">
        <span>{summary}</span>
        {children}
      </div>
      <div className="actions">
        {pageSize !== undefined && onPageSizeChange && (
          <label className="rows-per-page">
            <span>Rows</span>
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
            >
              {pageSizeOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
        )}
        <Button disabled={safePage <= 1} onClick={() => onPageChange(Math.max(1, safePage - 1))}>
          Previous
        </Button>
        <span>
          {safePage} / {totalPages}
        </span>
        <Button
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
        >
          Next
        </Button>
      </div>
    </div>
  );
}

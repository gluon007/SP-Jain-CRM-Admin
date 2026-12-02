import { useEffect, useState } from 'react';

export const PAGE_SIZE_OPTIONS = [10, 20, 50, 100] as const;

export function usePagination<T>(items: T[], resetKey?: string | number) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState<number>(10);

  useEffect(() => {
    setPage(1);
  }, [resetKey]);

  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * pageSize;
  const pagedItems = items.slice(startIndex, safePage * pageSize);

  const changePageSize = (nextSize: number) => {
    setPageSize(nextSize);
    setPage(1);
  };

  return {
    page: safePage,
    pageSize,
    totalPages,
    startIndex,
    pagedItems,
    setPage,
    changePageSize,
  };
}

'use client';

import { useMemo, useState } from 'react';
import { sortItems } from '../utils/helpers';

export function useTable(items, defaultSortField = '', defaultPageSize = 10) {
  const [sortField, setSortField] = useState(defaultSortField);
  const [sortOrder, setSortOrder] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const sortedItems = useMemo(
    () => sortItems(items, sortField, sortOrder),
    [items, sortField, sortOrder]
  );

  const totalPages = Math.max(1, Math.ceil(sortedItems.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sortedItems.slice(start, start + pageSize);
  }, [sortedItems, safePage, pageSize]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('asc');
    }
    setCurrentPage(1);
  };

  return {
    sortField,
    sortOrder,
    currentPage: safePage,
    setCurrentPage,
    pageSize,
    setPageSize: (size) => {
      setPageSize(size);
      setCurrentPage(1);
    },
    totalPages,
    totalItems: sortedItems.length,
    sortedItems,
    paginatedItems,
    handleSort
  };
}

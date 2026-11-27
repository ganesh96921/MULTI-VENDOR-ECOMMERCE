import { useCallback, useEffect, useState } from 'react';
import { useGetProductsQuery, useSearchProductsQuery } from '@/api/catalogApi';
import { useDebounce } from '@/lib/useDebounce';
import type { ProductStatus } from '@/types';

export const PAGE_SIZE = 20;

export type StatusFilter = 'ALL' | ProductStatus;

/**
 * Encapsulates list-page state: debounced search, status filter and
 * cursor-based pagination.
 *
 * Query strategy: when there is a non-empty search term we hit the dedicated
 * `/products/search` endpoint; otherwise we use the list endpoint (which also
 * supports a status filter). A cursor stack powers the Previous/Next controls.
 */
export function useProductList() {
  const [searchInput, setSearchInput] = useState('');
  const [status, setStatus] = useState<StatusFilter>('ALL');
  const [pageIndex, setPageIndex] = useState(0);
  const [cursorStack, setCursorStack] = useState<Array<string | undefined>>([undefined]);

  const debouncedSearch = useDebounce(searchInput.trim(), 400);
  const isSearching = debouncedSearch.length > 0;

  // Reset pagination whenever the effective query changes.
  useEffect(() => {
    setPageIndex(0);
    setCursorStack([undefined]);
  }, [debouncedSearch, status]);

  const cursor = cursorStack[pageIndex];

  const listQuery = useGetProductsQuery(
    {
      limit: PAGE_SIZE,
      cursor,
      status: status === 'ALL' ? undefined : status,
    },
    { skip: isSearching },
  );

  const searchQuery = useSearchProductsQuery(
    { q: debouncedSearch, limit: PAGE_SIZE, cursor },
    { skip: !isSearching },
  );

  const data = isSearching ? searchQuery.data : listQuery.data;
  const error = isSearching ? searchQuery.error : listQuery.error;

  const refetch = useCallback(() => {
    if (isSearching) {
      void searchQuery.refetch();
    } else {
      void listQuery.refetch();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSearching, debouncedSearch, cursor, status]);

  const pagination = data?.pagination;
  const canPrev = pageIndex > 0;
  const canNext = Boolean(pagination?.hasMore && pagination.nextCursor);

  const goNext = useCallback(() => {
    const nextCursor = pagination?.nextCursor;
    if (!nextCursor) return;
    setCursorStack((prev) => [...prev.slice(0, pageIndex + 1), nextCursor]);
    setPageIndex((prev) => prev + 1);
  }, [pagination, pageIndex]);

  const goPrev = useCallback(() => {
    setPageIndex((prev) => Math.max(0, prev - 1));
  }, []);

  return {
    searchInput,
    setSearchInput,
    status,
    setStatus,
    isSearching,
    debouncedSearch,
    pageIndex,
    canPrev,
    canNext,
    goNext,
    goPrev,
    items: data?.data ?? [],
    pagination,
    isLoading: isSearching ? searchQuery.isLoading : listQuery.isLoading,
    isFetching: isSearching ? searchQuery.isFetching : listQuery.isFetching,
    isError: isSearching ? searchQuery.isError : listQuery.isError,
    error,
    refetch,
  };
}

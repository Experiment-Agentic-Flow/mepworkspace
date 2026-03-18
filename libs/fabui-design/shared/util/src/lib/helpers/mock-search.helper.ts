import { PaginationMetadata, SearchResponse } from '../models/search-response.model';

/**
 * Builds a SearchResponse from an in-memory array, applying optional keyword
 * filtering, sorting, and offset-based pagination. Used by mock data services
 * so both mock and real API paths return the same response shape.
 *
 * @param allItems   Full array of mock entities
 * @param pageIndex  Zero-based page index
 * @param pageSize   Items per page
 * @param options    Optional keyword filter, sort comparator, and domain metadata
 */
export function mockSearchResponse<T, M = unknown>(
  allItems: T[],
  pageIndex: number,
  pageSize: number,
  options?: {
    keywordFilter?: (item: T) => boolean;
    sortCompare?: (a: T, b: T) => number;
    meta?: M;
  }
): SearchResponse<T, M> {
  let filtered = [...allItems];

  if (options?.keywordFilter) {
    filtered = filtered.filter(options.keywordFilter);
  }

  if (options?.sortCompare) {
    filtered.sort(options.sortCompare);
  }

  const totalItems = filtered.length;
  const totalPages = pageSize > 0 ? Math.ceil(totalItems / pageSize) : 0;
  const safePageIndex = Math.max(0, Math.min(pageIndex, Math.max(0, totalPages - 1)));
  const start = safePageIndex * pageSize;
  const paged = filtered.slice(start, start + pageSize);

  const pagination: PaginationMetadata = {
    pageIndex: safePageIndex,
    pageSize,
    totalItems,
    totalPages,
    hasPrevious: safePageIndex > 0,
    hasNext: safePageIndex < totalPages - 1,
  };

  const response: SearchResponse<T, M> = {
    data: paged,
    pagination,
  };

  if (options?.meta !== undefined) {
    response.meta = options.meta;
  }

  return response;
}

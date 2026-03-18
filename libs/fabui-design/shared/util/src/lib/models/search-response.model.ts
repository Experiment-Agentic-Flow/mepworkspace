/**
 * API Search Response models aligned with ADR-001 (API Search and Pagination)
 * and ADR-002 (Specification Pattern for MongoDB Repository).
 *
 * These interfaces define the standard response contract for all search endpoints.
 * The second generic M allows domain-specific metadata (e.g., ProjectAggregateStats).
 * See: apps/fabui-design/docs/adr/
 */

import { SearchCriteria, SortField } from './search-request.model';

export interface SearchResponse<T, M = unknown> {
  data: T[];
  search?: SearchCriteria;
  pagination: PaginationMetadata;
  sort?: SortField[];
  meta?: M;
}

export interface PaginationMetadata {
  pageIndex: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

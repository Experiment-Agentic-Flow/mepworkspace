/**
 * API Search Request models aligned with ADR-001 (API Search and Pagination)
 * and ADR-002 (Specification Pattern for MongoDB Repository).
 *
 * These interfaces define the standard request contract for all search endpoints.
 * See: apps/fabui-design/docs/adr/
 */

export interface SearchRequest {
  search?: SearchCriteria;
  pagination: PaginationCriteria;
  sort?: SortField[];
}

export interface SearchCriteria {
  keyword?: KeywordSearch;
  filters?: FilterGroup;
}

export interface KeywordSearch {
  value: string;
  fields?: string[];
}

export interface FilterGroup {
  group: 'AND' | 'OR';
  conditions: (FilterCondition | FilterGroup)[];
}

export interface FilterCondition {
  field: string;
  operator: FilterOperator;
  values: FilterValue[];
}

export type FilterOperator =
  | 'eq'
  | 'ne'
  | 'beq'
  | 'bne'
  | 'between'
  | 'gte'
  | 'lte'
  | 'gt'
  | 'lt';

export interface FilterValue {
  value: string;
}

export interface SortField {
  field: string;
  order: 'asc' | 'desc';
}

export interface PaginationCriteria {
  type?: 'offset' | 'cursor';
  pageIndex: number;
  pageSize: number;
}

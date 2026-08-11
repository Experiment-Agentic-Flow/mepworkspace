import { PagedResult } from './paged-result.model';
import { ComparisonProductStatus } from '../enums';

export interface GetComparisonResultsResponseSummary {
  totalProducts: number;
  newProducts: number;
  updatedProducts: number;
  unchangedProducts: number;
  criticalProducts: number;
}

export interface GetComparisonResultsResponseAttribute {
  name: string;
  afterValue: string;
  beforeValue: string;
  changed: boolean;
}

export interface GetComparisonResultsResponseProduct {
  status: ComparisonProductStatus;
  changesCount: number;
  attributes: GetComparisonResultsResponseAttribute[];
  anomalies: string[];
  sourceConflictGroupId: string;
  targetConflictGroupId: string;
}

export interface GetComparisonResultsResponse {
  fileId: string;
  summary: GetComparisonResultsResponseSummary;
  columns: string[];
  primaryKeyColumns: string[];
  products: PagedResult<GetComparisonResultsResponseProduct>;
}

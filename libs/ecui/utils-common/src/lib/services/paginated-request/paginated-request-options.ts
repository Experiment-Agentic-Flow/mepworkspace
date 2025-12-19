import { Observable } from 'rxjs';
import { PageResponse } from '@hcworkspace/ecui/utils-common-model';

/**
 * Configuration options for paginated requests
 */
export interface PaginatedRequestOptions<T> {
  /**
   * Function that fetches a single page of data
   */
  fetchPage: (pageNumber: number, pageSize: number) => Observable<PageResponse<T>>;
  
  /**
   * Initial page size for the first request (used to check if pagination is needed)
   * @default 10
   */
  initialPageSize?: number;
  
  /**
   * Page size for subsequent bulk requests
   * @default 500
   */
  bulkPageSize?: number;
  
  /**
   * Maximum number of concurrent HTTP requests
   * @default 5
   */
  concurrencyLimit?: number;
}

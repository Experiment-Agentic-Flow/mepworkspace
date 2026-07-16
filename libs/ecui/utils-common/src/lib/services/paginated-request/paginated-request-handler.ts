import { catchError, from, map, mergeMap, Observable, of, toArray } from 'rxjs';
import { PaginatedRequestOptions } from './paginated-request-options';
import { PaginatedRequestOptionsWbs } from './paginated-request-options-wbs';

/**
 * Utility class for handling paginated API requests with concurrent page fetching.
 *
 * This utility optimizes paginated requests by:
 * 1. Making an initial small request to check total items
 * 2. Calculating required pages based on larger page size
 * 3. Fetching multiple pages concurrently (up to concurrency limit)
 * 4. Flattening and returning all results
 *
 * @example
 * ```typescript
 * const items$ = PaginatedRequestUtil.fetchAllPages({
 *   fetchPage: (pageNumber, pageSize) =>
 *     this.client.get<PageResponse<Item>>(`/api/items?page=${pageNumber}&size=${pageSize}`),
 *   concurrencyLimit: 5
 * });
 * ```
 */
export class PaginatedRequestHandler {
  private static readonly DEFAULT_INITIAL_PAGE_SIZE = 10;
  private static readonly DEFAULT_BULK_PAGE_SIZE = 500;
  private static readonly DEFAULT_CONCURRENCY_LIMIT = 5;

  /**
   * Fetches all pages of data using concurrent requests
   *
   * @param config Configuration for the paginated request
   * @returns Observable that emits all items from all pages as a single array
   */
  public static fetchAllPages<T>(config: PaginatedRequestOptions<T>): Observable<T[]> {
    const {
      fetchPage,
      initialPageSize = this.DEFAULT_INITIAL_PAGE_SIZE,
      bulkPageSize = this.DEFAULT_BULK_PAGE_SIZE,
      concurrencyLimit = this.DEFAULT_CONCURRENCY_LIMIT
    } = config;

    return fetchPage(1, initialPageSize).pipe(
      mergeMap((firstPage) => {
        if (!firstPage || firstPage.totalElements === 0) {
          return of([]);
        }

        // If all the items were fetched in the first page, return right away
        if (firstPage.totalElements <= initialPageSize) {
          return of(firstPage.items);
        }

        const totalPages = Math.ceil(firstPage.totalElements / bulkPageSize);

        // If all items fit in one page with bulk page size, fetch that single page
        if (totalPages <= 1) {
          return fetchPage(1, bulkPageSize).pipe(
            map(page => page.items || [])
          );
        }

        // Create an array of page numbers (starting at 1)
        const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

        // Create observables for each page request
        const pageRequestObservables = pageNumbers.map(pageNumber =>
          fetchPage(pageNumber, bulkPageSize).pipe(
            map(page => page.items || []),
            catchError(error => {
              console.error(`Failed to fetch page ${pageNumber}:`, error);
              return of([] as T[]);
            })
          )
        );

        // Process page requests with the specified concurrency limit
        return from(pageRequestObservables).pipe(
          mergeMap(pageObservable => pageObservable, concurrencyLimit),
          toArray(),
          map(pageResults => {
            // Flatten the array of page results into a single array of items
            return pageResults.flat();
          })
        );
      })
    );
  }

  /**
   * Fetches all pages of data using concurrent requests and Trimble API standards
   *
   * @param config Configuration for the paginated request 
   * @returns Observable that emits all items from all pages as a single array
   */
  public static fetchAllPagesWbs<T>(config: PaginatedRequestOptionsWbs<T>): Observable<T[]> {
    const {
      fetchPage,
      initialPageSize = this.DEFAULT_INITIAL_PAGE_SIZE,
      bulkPageSize = this.DEFAULT_BULK_PAGE_SIZE,
      concurrencyLimit = this.DEFAULT_CONCURRENCY_LIMIT
    } = config;

    return fetchPage(0, initialPageSize).pipe(
      mergeMap((firstPage) => {
        if (!firstPage || firstPage.totalItems === 0) {
          return of([]);
        }

        // If all the items were fetched in the first page, return right away
        if (firstPage.totalItems <= initialPageSize) {
          return of(firstPage.items);
        }

        const totalPages = Math.ceil(firstPage.totalItems / bulkPageSize);

        // If all items fit in one page with bulk page size, fetch that single page
        if (totalPages <= 1) {
          return fetchPage(0, bulkPageSize).pipe(
            map(page => page.items || [])
          );
        }

        // Create an array of 0-based page indices
        const pageIndices = Array.from({ length: totalPages }, (_, i) => i);

        // Create observables for each page request
        const pageRequestObservables = pageIndices.map(pageIndex =>
          fetchPage(pageIndex, bulkPageSize).pipe(
            map(page => page.items || []),
            catchError(error => {
              console.error(`Failed to fetch page ${pageIndex}:`, error);
              return of([] as T[]);
            })
          )
        );

        // Process page requests with the specified concurrency limit
        return from(pageRequestObservables).pipe(
          mergeMap(pageObservable => pageObservable, concurrencyLimit),
          toArray(),
          map(pageResults => pageResults.flat())
        );
      })
    );
  }
}

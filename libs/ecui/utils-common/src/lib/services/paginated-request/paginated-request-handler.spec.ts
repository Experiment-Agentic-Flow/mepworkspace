import { of, throwError } from 'rxjs';
import { PaginatedRequestHandler } from './paginated-request-handler';
import { PageResponse } from '@hcworkspace/ecui/utils-common-model';

interface TestItem {
  id: string;
  name: string;
  description?: string;
}

// Helper to generate mock TestItem objects for tests
function generateMockItems(count: number, prefix: string = ''): TestItem[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}item-${i}`,
    name: `Test Item ${i}`,
    description: `Description for test item ${i}`
  }));
}

// Helper to create a mock paging response
function createMockPagingResponse(
  items: TestItem[],
  totalElements: number,
  pageSize: number = items.length
): PageResponse<TestItem> {
  return {
    items,
    itemCount: items.length,
    totalElements: totalElements,
    totalPages: Math.ceil(totalElements / pageSize)
  };
}

describe('PaginatedRequestHandler', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetAllMocks();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  describe('fetchAllPages', () => {
    it('should return empty array when first page has no items', (done) => {
      const emptyPage = createMockPagingResponse([], 0);
      const fetchPage = jest.fn().mockReturnValue(of(emptyPage));

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        expect(result).toEqual([]);
        expect(fetchPage).toHaveBeenCalledTimes(1);
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        done();
      });
    });

    it('should return empty array when first page is null', (done) => {
      const fetchPage = jest.fn().mockReturnValue(of(null));

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        expect(result).toEqual([]);
        expect(fetchPage).toHaveBeenCalledTimes(1);
        done();
      });
    });

    it('should return items from first page when all items fit in initial page size', (done) => {
      const items = generateMockItems(5);
      const singlePage = createMockPagingResponse(items, items.length);
      const fetchPage = jest.fn().mockReturnValue(of(singlePage));

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        expect(result).toEqual(items);
        expect(fetchPage).toHaveBeenCalledTimes(1);
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        done();
      });
    });

    it('should fetch single bulk page when items exceed initial page size but fit in one bulk page', (done) => {
      const totalItems = 50;
      const items = generateMockItems(totalItems);

      const firstPage = createMockPagingResponse(items.slice(0, 10), totalItems, 10);
      const bulkPage = createMockPagingResponse(items, totalItems, 500);

      const fetchPage = jest.fn()
        .mockReturnValueOnce(of(firstPage))
        .mockReturnValueOnce(of(bulkPage));

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        expect(result).toEqual(items);
        expect(fetchPage).toHaveBeenCalledTimes(2);
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        expect(fetchPage).toHaveBeenCalledWith(1, 500);
        done();
      });
    });

    it('should return empty array when single bulk page response has no items', (done) => {
      const totalItems = 50;

      const firstPage = createMockPagingResponse(generateMockItems(10), totalItems, 10);
      const emptyBulkPage = createMockPagingResponse([], totalItems, 500);

      const fetchPage = jest.fn()
        .mockReturnValueOnce(of(firstPage))
        .mockReturnValueOnce(of(emptyBulkPage));

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        expect(result).toEqual([]);
        expect(fetchPage).toHaveBeenCalledTimes(2);
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        expect(fetchPage).toHaveBeenCalledWith(1, 500);
        done();
      });
    });

    it('should return empty array when single bulk page response has undefined items', (done) => {
      const totalItems = 50;

      const firstPage = createMockPagingResponse(generateMockItems(10), totalItems, 10);
      const bulkPageWithUndefinedItems = createMockPagingResponse([], totalItems, 500);
      bulkPageWithUndefinedItems.items = undefined;

      const fetchPage = jest.fn()
        .mockReturnValueOnce(of(firstPage))
        .mockReturnValueOnce(of(bulkPageWithUndefinedItems));

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        expect(result).toEqual([]);
        expect(fetchPage).toHaveBeenCalledTimes(2);
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        expect(fetchPage).toHaveBeenCalledWith(1, 500);
        done();
      });
    });

    it('should fetch multiple pages concurrently when total items require multiple bulk pages', (done) => {
      const totalItems = 1200;
      const pageSize = 500;
      const totalPages = 3; // 1200 / 500 = 3 (ceiling)

      const firstPage = createMockPagingResponse(generateMockItems(10, 'initial-'), totalItems, 10);

      const fetchPage = jest.fn().mockImplementation(
        (pageNumber: number, reqPageSize: number) => {
          if (pageNumber === 1 && reqPageSize === 10) {
            return of(firstPage);
          }
          const itemsInPage = pageNumber === totalPages
            ? totalItems - (reqPageSize * (totalPages - 1))
            : reqPageSize;
          return of(createMockPagingResponse(
            generateMockItems(itemsInPage, `page${pageNumber}-`),
            totalItems,
            reqPageSize
          ));
        }
      );

      PaginatedRequestHandler.fetchAllPages<TestItem>({
        fetchPage,
        concurrencyLimit: 3
      }).subscribe(result => {
        expect(result.length).toBe(totalItems);
        // Should have called: 1 initial + 3 bulk pages
        expect(fetchPage).toHaveBeenCalledTimes(4);
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        expect(fetchPage).toHaveBeenCalledWith(1, 500);
        expect(fetchPage).toHaveBeenCalledWith(2, 500);
        expect(fetchPage).toHaveBeenCalledWith(3, 500);
        // Verify items from different pages are present
        expect(result.some(item => item.id.startsWith('page1-'))).toBe(true);
        expect(result.some(item => item.id.startsWith('page2-'))).toBe(true);
        expect(result.some(item => item.id.startsWith('page3-'))).toBe(true);
        done();
      });
    });

    it('should continue fetching other pages and log error when one page fetch fails', (done) => {
      const totalItems = 1000;
      const pageSize = 500;
      const firstPage = createMockPagingResponse(generateMockItems(10), totalItems, 10);

      const fetchPage = jest.fn().mockImplementation(
        (pageNumber: number, reqPageSize: number) => {
          if (pageNumber === 1 && reqPageSize === 10) {
            return of(firstPage);
          }
          // Simulate error on page 2
          if (pageNumber === 2) {
            return throwError(() => new Error('Network error'));
          }
          return of(createMockPagingResponse(
            generateMockItems(reqPageSize, `page${pageNumber}-`),
            totalItems,
            reqPageSize
          ));
        }
      );

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        // Should return items from successful page 1 only (page 2 failed)
        expect(result.length).toBe(pageSize);
        expect(result.every(item => item.id.startsWith('page1-'))).toBe(true);
        expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to fetch page 2:', expect.any(Error));
        expect(consoleErrorSpy).toHaveBeenCalledTimes(1);
        expect(fetchPage).toHaveBeenCalledTimes(3); // 1 initial + 2 bulk pages
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        expect(fetchPage).toHaveBeenCalledWith(1, 500);
        expect(fetchPage).toHaveBeenCalledWith(2, 500);
        done();
      });
    });

    it('should return items from successful pages when one page returns empty array', (done) => {
      const totalItems = 1000;
      const pageSize = 500;
      const firstPage = createMockPagingResponse(generateMockItems(10), totalItems, 10);

      const fetchPage = jest.fn().mockImplementation(
        (pageNumber: number, reqPageSize: number) => {
          if (pageNumber === 1 && reqPageSize === 10) {
            return of(firstPage);
          }
          if (pageNumber === 2) {
            return of(createMockPagingResponse([], totalItems, reqPageSize));
          }
          return of(createMockPagingResponse(
            generateMockItems(reqPageSize, `page${pageNumber}-`),
            totalItems,
            reqPageSize
          ));
        }
      );

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        // Should get items from page 1 only (page 2 empty)
        expect(result.length).toBe(pageSize);
        expect(result.every(item => item.id.startsWith('page1-'))).toBe(true);
        expect(fetchPage).toHaveBeenCalledTimes(3); // 1 initial + 2 bulk pages
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        expect(fetchPage).toHaveBeenCalledWith(1, 500);
        expect(fetchPage).toHaveBeenCalledWith(2, 500);
        done();
      });
    });

    it('should return items from successful pages when one page returns undefined items', (done) => {
      const totalItems = 515;
      const pageSize = 500;
      const firstPage = createMockPagingResponse(generateMockItems(10), totalItems, 10);

      const fetchPage = jest.fn().mockImplementation(
        (pageNumber: number, reqPageSize: number) => {
          if (pageNumber === 1 && reqPageSize === 10) {
            return of(firstPage);
          }
          if (pageNumber === 2) {
            const response = createMockPagingResponse([], totalItems, reqPageSize);
            response.items = undefined;
            return of(response);
          }
          return of(createMockPagingResponse(
            generateMockItems(reqPageSize, `page${pageNumber}-`),
            totalItems,
            reqPageSize
          ));
        }
      );

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        // Should get items from page 1 only (page 2 has undefined items)
        expect(result.length).toBe(pageSize);
        expect(result.every(item => item.id.startsWith('page1-'))).toBe(true);
        expect(fetchPage).toHaveBeenCalledTimes(3); // 1 initial + 2 bulk pages
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        expect(fetchPage).toHaveBeenCalledWith(1, 500);
        expect(fetchPage).toHaveBeenCalledWith(2, 500);
        done();
      });
    });

    it('should use custom initialPageSize when provided', (done) => {
      const items = generateMockItems(20);
      const firstPage = createMockPagingResponse(items, items.length, 20);
      const fetchPage = jest.fn().mockReturnValue(of(firstPage));

      PaginatedRequestHandler.fetchAllPages<TestItem>({
        fetchPage,
        initialPageSize: 20
      }).subscribe(result => {
        expect(fetchPage).toHaveBeenCalledWith(1, 20);
        expect(result).toEqual(items);
        done();
      });
    });

    it('should use custom bulkPageSize when provided', (done) => {
      const totalItems = 100;
      const items = generateMockItems(totalItems);

      const firstPage = createMockPagingResponse(items.slice(0, 10), totalItems, 10);
      const bulkPage = createMockPagingResponse(items, totalItems, 100);

      const fetchPage = jest.fn()
        .mockReturnValueOnce(of(firstPage))
        .mockReturnValueOnce(of(bulkPage));

      PaginatedRequestHandler.fetchAllPages<TestItem>({
        fetchPage,
        bulkPageSize: 100
      }).subscribe(result => {
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        expect(fetchPage).toHaveBeenCalledWith(1, 100);
        expect(result).toEqual(items);
        done();
      });
    });

    it('should use custom concurrencyLimit when provided', (done) => {
      const totalItems = 1500; // 3 pages with pageSize 500
      const pageSize = 500;
      const firstPage = createMockPagingResponse(generateMockItems(10), totalItems, 10);

      const fetchPage = jest.fn().mockImplementation(
        (pageNumber: number, reqPageSize: number) => {
          if (reqPageSize !== pageSize) {
            return of(firstPage);
          }
          return of(createMockPagingResponse(
            generateMockItems(pageSize, `page${pageNumber}-`),
            totalItems,
            pageSize
          ));
        }
      );

      PaginatedRequestHandler.fetchAllPages<TestItem>({
        fetchPage,
        concurrencyLimit: 2
      }).subscribe(result => {
        expect(result.length).toBe(totalItems);
        expect(fetchPage).toHaveBeenCalledTimes(4); // 1 initial + 3 pages
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        expect(fetchPage).toHaveBeenCalledWith(1, 500);
        expect(fetchPage).toHaveBeenCalledWith(2, 500);
        expect(fetchPage).toHaveBeenCalledWith(3, 500);
        expect(result.some(item => item.id.startsWith('page1-'))).toBe(true);
        expect(result.some(item => item.id.startsWith('page2-'))).toBe(true);
        expect(result.some(item => item.id.startsWith('page3-'))).toBe(true);
        done();
      });
    });

    it('should use default configuration options when none are provided', (done) => {
      const items = generateMockItems(5);
      const page = createMockPagingResponse(items, items.length);
      const fetchPage = jest.fn().mockReturnValue(of(page));

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        expect(result).toEqual(items);
        // Should use defaults: initialPageSize=10, bulkPageSize=500, concurrencyLimit=5
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        expect(fetchPage).toHaveBeenCalledTimes(1);
        done();
      });
    });
  });
});

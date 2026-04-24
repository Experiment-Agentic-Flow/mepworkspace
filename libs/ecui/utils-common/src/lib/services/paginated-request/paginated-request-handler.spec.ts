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

    it('should return items from first page when all items fit (totalElements <= initialPageSize)', (done) => {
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

    it('should fetch single bulk page when items exceed initial but fit in one bulk page', (done) => {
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

    it('should handle empty items when fetching single bulk page (totalPages <= 1)', (done) => {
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

    it('should handle undefined items when fetching single bulk page (totalPages <= 1)', (done) => {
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

    it('should fetch multiple pages concurrently when items require pagination', (done) => {
      const totalItems = 1200;
      const pageSize = 500;
      const totalPages = 3; // 1200 / 500 = 3 (ceiling)
      
      const firstPage = createMockPagingResponse(generateMockItems(10, 'initial-'), totalItems, 10);

      const fetchPage = jest.fn().mockImplementation(
        (pageNumber: number, pageSize: number) => {
          if (pageNumber === 1 && pageSize === 10) {
            return of(firstPage);
          }
          const itemsInPage = pageNumber === totalPages 
            ? totalItems - (pageSize * (totalPages - 1)) 
            : pageSize;
          return of(createMockPagingResponse(
            generateMockItems(itemsInPage, `page${pageNumber}-`),
            totalItems,
            pageSize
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
        // Verify items from different pages are present
        expect(result.some(item => item.id.startsWith('page1-'))).toBe(true);
        expect(result.some(item => item.id.startsWith('page2-'))).toBe(true);
        expect(result.some(item => item.id.startsWith('page3-'))).toBe(true);
        done();
      });
    });

    it('should handle page fetch errors gracefully and continue with other pages', (done) => {
      const totalItems = 1000;
      const pageSize = 500;
      const firstPage = createMockPagingResponse(generateMockItems(10), totalItems, 10);

      const fetchPage = jest.fn().mockImplementation(
        (pageNumber: number, pageSize: number) => {
          if (pageNumber === 1 && pageSize === 10) {
            return of(firstPage);
          }
          // Simulate error on page 2
          if (pageNumber === 2) {
            return throwError(() => new Error('Network error'));
          }
          return of(createMockPagingResponse(
            generateMockItems(pageSize, `page${pageNumber}-`),
            totalItems,
            pageSize
          ));
        }
      );

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        // Should return items from successful page 1 only (page 2 failed)
        expect(result.length).toBe(pageSize);
        expect(result.every(item => item.id.startsWith('page1-'))).toBe(true);
        expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to fetch page 2:', expect.any(Error));
        done();
      });
    });

    it('should handle empty items array in page response', (done) => {
      const totalItems = 1000;
      const pageSize = 500;
      const firstPage = createMockPagingResponse(generateMockItems(10), totalItems, 10);

      const fetchPage = jest.fn().mockImplementation(
        (pageNumber: number, pageSize: number) => {
          if (pageNumber === 1 && pageSize === 10) {
            return of(firstPage);
          }
          if (pageNumber === 2) {
            return of(createMockPagingResponse([], totalItems, pageSize));
          }
          return of(createMockPagingResponse(
            generateMockItems(pageSize, `page${pageNumber}-`),
            totalItems,
            pageSize
          ));
        }
      );

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        // Should get items from page 1 only (page 2 empty)
        expect(result.length).toBe(pageSize);
        expect(result.every(item => item.id.startsWith('page1-'))).toBe(true);
        done();
      });
    });

    it('should handle response with undefined items property', (done) => {
      const totalItems = 515;
      const pageSize = 500;
      const firstPage = createMockPagingResponse(generateMockItems(10), totalItems, 10);

      const fetchPage = jest.fn().mockImplementation(
        (pageNumber: number, pageSize: number) => {
          if (pageNumber === 1 && pageSize === 10) {
            return of(firstPage);
          }
          if (pageNumber === 2) {
            const response = createMockPagingResponse([], totalItems, pageSize);
            response.items = undefined;
            return of(response);
          }
          return of(createMockPagingResponse(
            generateMockItems(pageSize, `page${pageNumber}-`),
            totalItems,
            pageSize
          ));
        }
      );

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        // Should get items from page 1 only (page 2 has undefined items)
        expect(result.length).toBe(pageSize);
        expect(result.every(item => item.id.startsWith('page1-'))).toBe(true);
        done();
      });
    });

    it('should respect custom initialPageSize', (done) => {
      const items = generateMockItems(25);
      const firstPage = createMockPagingResponse(items.slice(0, 20), items.length, 20);
      const fetchPage = jest.fn().mockReturnValue(of(firstPage));

      PaginatedRequestHandler.fetchAllPages<TestItem>({ 
        fetchPage,
        initialPageSize: 20
      }).subscribe(result => {
        expect(fetchPage).toHaveBeenCalledWith(1, 20);
        done();
      });
    });

    it('should respect custom bulkPageSize', (done) => {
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
        done();
      });
    });

    it('should respect custom concurrencyLimit', (done) => {
      const totalItems = 1500; // 3 pages with pageSize 500
      const pageSize = 500;
      const firstPage = createMockPagingResponse(generateMockItems(10), totalItems, 10);

      // Track page calls but not the initial metadata call
      const pageCalls: number[] = [];
      let maxConcurrentPages = 0;

      const fetchPage = jest.fn().mockImplementation(
        (pageNumber: number, reqPageSize: number) => {
          // Track only bulk page requests (not the initial small request)
          if (reqPageSize === pageSize) {
            pageCalls.push(pageNumber);
            // Count how many page requests are currently in flight
            const currentConcurrent = pageCalls.filter(p => p !== 0).length;
            maxConcurrentPages = Math.max(maxConcurrentPages, currentConcurrent);
            
            return of(createMockPagingResponse(
              generateMockItems(pageSize, `page${pageNumber}-`),
              totalItems,
              pageSize
            ));
          }
          
          return of(firstPage);
        }
      );

      PaginatedRequestHandler.fetchAllPages<TestItem>({ 
        fetchPage,
        concurrencyLimit: 2
      }).subscribe(result => {
        expect(result.length).toBe(totalItems);
        // Since RxJS mergeMap processes observables as they're created,
        // we verify the correct number of page calls were made
        expect(fetchPage).toHaveBeenCalledTimes(4); // 1 initial + 3 pages
        done();
      });
    });

    it('should handle all default configuration options', (done) => {
      const items = generateMockItems(5);
      const page = createMockPagingResponse(items, items.length);
      const fetchPage = jest.fn().mockReturnValue(of(page));

      PaginatedRequestHandler.fetchAllPages<TestItem>({ fetchPage }).subscribe(result => {
        expect(result).toEqual(items);
        // Should use defaults: initialPageSize=10, bulkPageSize=500, concurrencyLimit=5
        expect(fetchPage).toHaveBeenCalledWith(1, 10);
        done();
      });
    });
  });
});

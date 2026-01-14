import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from "@angular/common/http"
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { of } from 'rxjs';

import { EstimateItemService } from './estimate-items.service';
import { EstimatesConfig } from '../config/estimate.config';
import { CrudServiceStub } from '@hcworkspace/ecui/utils-common';
import { EstimateItemDto } from '@hcworkspace/ecui/shared/estimates/model';
import { PageResponse } from '@hcworkspace/ecui/utils-common-model';

const config: EstimatesConfig ={
  estimateItemURI: 'https://dev-estimateItem',
  estimateTotalsURI: 'https://dev-estimateTotals',
  applicationId: 'DummyAppId'
};

// Helper to generate mock EstimateItemDto objects for tests
function generateMockItems(count: number, prefix: string = '') : EstimateItemDto[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${prefix}item-${i}`,
    name: `Test Item ${i}`,
    description: `Description for test item ${i}`
  } as unknown as EstimateItemDto));
}

// Helper to create a mock paging response
function createMockPagingResponse(items: EstimateItemDto[], totalElements: number, pageSize: number = items.length): PageResponse<EstimateItemDto> {
  return {
    items,
    itemCount: items.length,
    totalElements: totalElements,
    totalPages: Math.ceil(totalElements / pageSize)
  };
}

describe(EstimateItemService.name, () => {
  let service: EstimateItemService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: EstimatesConfig, useFactory: () => config }
      ]
    });

    service = TestBed.inject(EstimateItemService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify(); // Verify that no unmatched requests are outstanding
  })

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call getByAnnotationId', () => {
    const service: EstimateItemService = TestBed.inject(EstimateItemService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    let result: boolean;
    const canUnlink = true;
    service.canUnlinkAnnotation('1', 'a-1').subscribe(canUnlink => {
      result = canUnlink;
    })
    const testRequest = httpTestingController.expectOne(`${config.estimateItemURI}/EstimateItem/EstimateItems/1/a-1`);
    testRequest.flush(canUnlink);
    expect(testRequest.request.method).toEqual('GET');
    expect(testRequest.request.url).toEqual(`${config.estimateItemURI}/EstimateItem/EstimateItems/1/a-1`);
    expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');
    expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
    expect(testRequest.request.headers.get('Accept-Language')).toEqual('en-US');
  });

  it('should use custom languageId from localStorage in Accept-Language header', () => {
    const customLanguageId = 'fr-FR';
    spyOn(localStorage, 'getItem').and.returnValue(customLanguageId);

    const estimateId = 'test-estimate-123';
    service.getByEstimateId(estimateId).subscribe();

    const testRequest = httpTestingController.expectOne(
      `${config.estimateItemURI}/EstimateItem?estimateId=${estimateId}&pageSize=10&pageNumber=1`
    );

    // Verify the Accept-Language header matches the custom languageId
    expect(testRequest.request.headers.get('Accept-Language')).toEqual(customLanguageId);
    expect(testRequest.request.headers.get('X-Application')).toEqual('EstimationConstruct');
    expect(testRequest.request.headers.get('Content-Type')).toEqual('application/json');

    testRequest.flush(createMockPagingResponse([], 0));
  });

  describe('getByEstimateId', () => {
    const estimateId = 'estimate-123';
    const baseUri = `${config.estimateItemURI}/EstimateItem?estimateId=${estimateId}`;
    
    it('should return empty array when no items found', () => {
      let results: EstimateItemDto[] = null;
      
      service.getByEstimateId(estimateId).subscribe(res => {
        results = res;
      });

      // First request to get total count
      const req = httpTestingController.expectOne(`${baseUri}&pageSize=10&pageNumber=1`);
      expect(req.request.method).toEqual('GET');
      
      // Return empty first page
      const emptyResponse = createMockPagingResponse([], 0);
      req.flush(emptyResponse);
      
      expect(results).toEqual([]);
    });
    
    it('should fetch all items in a single page when total items <= pageSize', () => {
      const mockItems = generateMockItems(5);
      const totalItems = mockItems.length;
      let results: EstimateItemDto[] = null;
      
      service.getByEstimateId(estimateId).subscribe(res => {
        results = res;
      });
        // First request to get total count (with small pageSize)
      // Since totalElements (5) <= initialPageSize (10), the utility returns these items immediately
      const initialReq = httpTestingController.expectOne(`${baseUri}&pageSize=10&pageNumber=1`);
      expect(initialReq.request.method).toEqual('GET');
      initialReq.flush(createMockPagingResponse(mockItems.slice(0, Math.min(10, mockItems.length)), totalItems));
      
      // No second request should be made since all items fit in the first page
      expect(results).toEqual(mockItems);
    });

    it('should fetch all items in a single page but two requests when total items <= pageSize but > initialPageSize', () => {
      const mockItems = generateMockItems(15);
      const totalItems = mockItems.length;
      let results: EstimateItemDto[] = null;
      
      service.getByEstimateId(estimateId).subscribe(res => {
        results = res;
      });
        // First request to get total count (with small pageSize)
      const initialReq = httpTestingController.expectOne(`${baseUri}&pageSize=10&pageNumber=1`);
      expect(initialReq.request.method).toEqual('GET');
      initialReq.flush(createMockPagingResponse(mockItems.slice(0, Math.min(10, mockItems.length)), totalItems));
      
      // Second request to get all items with normal pageSize
      const fullPageReq = httpTestingController.expectOne(`${baseUri}&pageSize=500&pageNumber=1`);
      expect(fullPageReq.request.method).toEqual('GET');
      fullPageReq.flush(createMockPagingResponse(mockItems, totalItems));
      
      expect(results).toEqual(mockItems);
    });
    
    it('should fetch multiple pages when items exceed pageSize', () => {
      // Create 1200 items to get multiple pages
      const totalItems = 1200;
      const pageSize = 500;
      const totalPages = 3; // 1200 / 500 = 3 (ceiling)
      
      let results: EstimateItemDto[] = null;
      
      service.getByEstimateId(estimateId).subscribe(res => {
        results = res;
      });
        // First request to get total count
      const initialReq = httpTestingController.expectOne(`${baseUri}&pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10, 'initial-'), totalItems, 10));
      
      // Three page requests should follow with pageSize=500
      const pageRequests = [];
      for (let i = 1; i <= totalPages; i++) {
        const pageReq = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=${i}`);
        expect(pageReq.request.method).toEqual('GET');
        pageReq.flush(createMockPagingResponse(
          generateMockItems(i === totalPages ? totalItems - (pageSize * (totalPages - 1)) : pageSize, `page${i}-`), 
          totalItems, 
          pageSize
        ));
        pageRequests.push(pageReq);
      }
      
      // Verify that we processed the expected number of pages
      expect(pageRequests.length).toBe(totalPages);
      
      // Verify we have the correct number of results
      expect(results).toBeDefined();
      expect(results.length).toBe(totalItems);
      
      // Check for items from different pages to ensure we merged correctly
      expect(results.some(item => item.id.startsWith('page1-'))).toBeTrue();
      expect(results.some(item => item.id.startsWith('page2-'))).toBeTrue();
      expect(results.some(item => item.id.startsWith('page3-'))).toBeTrue();
    });
    
    it('should respect the concurrency limit when fetching multiple pages', (done: DoneFn) => {
      const totalItems = 1500; // 3 pages with pageSize 500
      const pageSize = 500;
      service.concurrencyLimit = 2; // Only allow 2 concurrent requests
      
      service.getByEstimateId(estimateId).subscribe(res => {
        expect(res.length).toBe(totalItems);
        done();
      });
        // First request to get metadata
      const initialReq = httpTestingController.expectOne(`${baseUri}&pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10), totalItems, 10));
      
      // We should initially see concurrencyLimit (2) page requests
      const page1Req = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=1`);
      const page2Req = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=2`);
        // No more requests should be pending yet (concurrencyLimit = 2)
      httpTestingController.match(req => req.url.includes(`pageNumber=3`)).forEach(() => {
        fail('Page 3 request should not be made until earlier pages complete');
      });
      
      // Flush the first page request
      page1Req.flush(createMockPagingResponse(generateMockItems(pageSize, 'page1-'), totalItems, pageSize));
        // Now we should see the request for page 3
      const page3Req = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=3`);
      
      // Flush remaining requests
      page2Req.flush(createMockPagingResponse(generateMockItems(pageSize, 'page2-'), totalItems, pageSize));
      page3Req.flush(createMockPagingResponse(generateMockItems(totalItems - (2 * pageSize), 'page3-'), totalItems, pageSize));
      
      // The done() in the subscribe callback will confirm completion
    });
    
    it('should handle errors in page requests gracefully', () => {
      const totalItems = 1000; // 2 pages with pageSize 500
      const pageSize = 500;
      let results: EstimateItemDto[] = null;
      
      service.getByEstimateId(estimateId).subscribe(res => {
        results = res;
      });
      
      // First request to get total count
      const initialReq = httpTestingController.expectOne(`${baseUri}&pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10), totalItems, 10));
      
      // Page 1 request - successful
      const page1Req = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=1`);
      page1Req.flush(createMockPagingResponse(generateMockItems(pageSize, 'page1-'), totalItems, pageSize));
      
      // Page 2 request - error
      const page2Req = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=2`);
      page2Req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
      
      // We should still get the items from page 1
      expect(results).toBeDefined();
      expect(results.length).toBe(pageSize); // Only the successful page
      expect(results.every(item => item.id.startsWith('page1-'))).toBeTrue();
    });
    
    it('should handle empty response for specific pages', () => {
      const totalItems = 1000; // 2 pages with pageSize 500
      const pageSize = 500;
      let results: EstimateItemDto[] = null;
      
      service.getByEstimateId(estimateId).subscribe(res => {
        results = res;
      });
      
      // First request to get total count
      const initialReq = httpTestingController.expectOne(`${baseUri}&pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10), totalItems, 10));
      
      // Page 1 request - successful
      const page1Req = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=1`);
      page1Req.flush(createMockPagingResponse(generateMockItems(pageSize, 'page1-'), totalItems, pageSize));
      
      // Page 2 request - success but with empty items array
      const page2Req = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=2`);
      page2Req.flush(createMockPagingResponse([], totalItems, pageSize));
      
      // We should still get the items from page 1
      expect(results).toBeDefined();
      expect(results.length).toBe(pageSize); // Only the successful page
      expect(results.every(item => item.id.startsWith('page1-'))).toBeTrue();
    });

    it('should handle response with no items object for one request', () => {
      const totalItems = 15;
      const pageSize = 500;
      let results: EstimateItemDto[] = null;
      
      service.getByEstimateId(estimateId).subscribe(res => {
        results = res;
      });
      
      // First request to get total count
      const initialReq = httpTestingController.expectOne(`${baseUri}&pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10), totalItems, 10));

      // Page 1 request - failed
      const page1Req = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=1`);
      const mockPage1Response = createMockPagingResponse(generateMockItems(5), totalItems, 5);
      mockPage1Response.items = undefined; // Simulate no items object
      page1Req.flush(mockPage1Response);

      // We should get an empty array since no items were returned
      expect(results).toBeDefined();
      expect(results.length).toBe(0);
    });

    it('should handle response with no items object for two concurrent requests', () => {
      const totalItems = 515;
      const pageSize = 500;
      let results: EstimateItemDto[] = null;
      
      service.getByEstimateId(estimateId).subscribe(res => {
        results = res;
      });
      
      // First request to get total count
      const initialReq = httpTestingController.expectOne(`${baseUri}&pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10), totalItems, 10));

      // Page 1 request - successful
      const page1Req = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=1`);
      page1Req.flush(createMockPagingResponse(generateMockItems(pageSize, 'page1-'), totalItems, pageSize));
      
      // Page 2 request - success but with empty items array
      const page2Req = httpTestingController.expectOne(`${baseUri}&pageSize=${pageSize}&pageNumber=2`);
      const mockPage2Response = createMockPagingResponse(generateMockItems(5), totalItems, 5);
      mockPage2Response.items = undefined; // Simulate no items object
      page2Req.flush(mockPage2Response);

      // We should still get the items from page 1
      expect(results).toBeDefined();
      expect(results.length).toBe(500);
    });
  });
});

export class EstimateItemServiceStub extends CrudServiceStub {
  private static theStub = new EstimateItemServiceStub();

  static provide() {
      // Can use instances instead
      return { provide: EstimateItemService, useFactory: () => EstimateItemServiceStub.theStub };
  }

  addEstimateItems(value: string[]) { return of([]) }
  getByEstimateId(estimateId: string) { return of([]) }
  canUnlinkAnnotation(estimateId: string, annotationId: string) { return of(false) }
}

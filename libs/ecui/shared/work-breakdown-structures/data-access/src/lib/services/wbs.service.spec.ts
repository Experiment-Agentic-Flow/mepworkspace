import { TestBed } from '@angular/core/testing';
import { HttpClientModule } from '@angular/common/http';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { WbsService } from './wbs.service';
import { WbsItemDto } from '../models/dto/wbsitem';
import { WbsEstimateIntersectDto } from '../models/dto/wbs-estimate-intersect';
import { WorkBreakdownStructuresConfig } from '../config/work-breakdown-structures.config';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { PageResponseTrimbleApiStandards } from '@hcworkspace/ecui/utils-common-model';

const config: WorkBreakdownStructuresConfig = <any>{ wbsURI: 'https://dev-wbsTest' };

function generateMockWbsItems(count: number, prefix: string = ''): WbsItemDto[] {
  return Array.from(
    { length: count },
    (_, i) =>
      ({
        id: `${prefix}item-${i}`,
        name: `Test WBS Item ${i}`,
        code: `code-${prefix}${i}`,
      }) as unknown as WbsItemDto
  );
}

function createMockWbsPageResponse(
  items: WbsItemDto[],
  totalItems: number,
  pageSize: number = items.length
): PageResponseTrimbleApiStandards<WbsItemDto> {
  return {
    items,
    pageIndex: 0,
    pageSize,
    totalItems,
  };
}

describe('WbsService', () => {
  let service: WbsService;
  let httpTestingController: HttpTestingController;

  const wbs = (
    id: string,
    code: string = '',
    name: string = '',
    libraryId: string = '',
    quantity: string = '',
    unit: string = '',
    keyQuantityType: string = '',
    parentWorkBreakDownId: string = '',
    workBreakDownTypeId: string = '',
    lastModified: Date = undefined,
    lastModifiedBy: string = '',
    rootWorkBreakDownTypeId: string
  ): WbsItemDto => ({
    id,
    code: code || `code-${id}`,
    name: name || `name-${id}`,
    unit: unit || `unit-${id}`,
    keyQuantityType: keyQuantityType || `keyqtytype-${id}`,
    libraryId,
    parentWorkBreakDownId,
    workBreakDownTypeId,
    lastModified,
    lastModifiedBy,
    rootWorkBreakDownTypeId,
  });

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientModule, HttpClientTestingModule],
      providers: [{ provide: WorkBreakdownStructuresConfig, useFactory: () => config }],
    });
    service = TestBed.inject(WbsService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    localStorage.removeItem('languageId');
    httpTestingController.verify();
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('getWbsItems', () => {
    const baseUri = `${config.wbsURI}/workbreakdowns/paginated`;

    it('should return empty array when no items found', () => {
      let results: WbsItemDto[] = null;

      service.getWbsItems().subscribe((res) => {
        results = res;
      });
      const req = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=10`);
      expect(req.request.method).toEqual('GET');

      const emptyResponse = createMockWbsPageResponse([], 0);
      req.flush(emptyResponse);

      expect(results).toEqual([]);
    });

    it('should fetch all items in a single page when total items <= pageSize', () => {
      const mockItems = generateMockWbsItems(15);
      const totalItems = mockItems.length;
      let results: WbsItemDto[] = null;

      service.getWbsItems().subscribe((res) => {
        results = res;
      });
      const initialReq = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=10`);
      expect(initialReq.request.method).toEqual('GET');
      initialReq.flush(createMockWbsPageResponse(mockItems.slice(0, Math.min(10, mockItems.length)), totalItems));

      const fullPageReq = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=500`);
      expect(fullPageReq.request.method).toEqual('GET');
      fullPageReq.flush(createMockWbsPageResponse(mockItems, totalItems));

      expect(results).toEqual(mockItems);
    });

    it('should fetch multiple pages when items exceed pageSize', () => {
      const totalItems = 1200;
      const pageSize = 500;
      const totalPages = 3; // 1200 / 500 = 3 (ceiling)

      let results: WbsItemDto[] = null;

      service.getWbsItems().subscribe((res) => {
        results = res;
      });
      const initialReq = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=10`);
      initialReq.flush(createMockWbsPageResponse(generateMockWbsItems(10, 'initial-'), totalItems, 10));

      const pageRequests = [];
      for (let i = 0; i < totalPages; i++) {
        const pageReq = httpTestingController.expectOne(`${baseUri}?pageIndex=${i}&pageSize=${pageSize}`);
        expect(pageReq.request.method).toEqual('GET');
        pageReq.flush(
          createMockWbsPageResponse(
            generateMockWbsItems(
              i === totalPages - 1 ? totalItems - pageSize * (totalPages - 1) : pageSize,
              `page${i + 1}-`
            ),
            totalItems,
            pageSize
          )
        );
        pageRequests.push(pageReq);
      }

      expect(pageRequests.length).toBe(totalPages);
      expect(results).toBeDefined();
      expect(results.length).toBe(totalItems);
      expect(results.some((item) => item.id.startsWith('page1-'))).toBe(true);
      expect(results.some((item) => item.id.startsWith('page2-'))).toBe(true);
      expect(results.some((item) => item.id.startsWith('page3-'))).toBe(true);
    });

    it('should respect the concurrency limit when fetching multiple pages', (done) => {
      const totalItems = 1500; // 3 pages with pageSize 500
      const pageSize = 500;
      service.concurrencyLimit = 2; // Only allow 2 concurrent requests

      service.getWbsItems().subscribe((res) => {
        expect(res.length).toBe(totalItems);
        done();
      });
      const initialReq = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=10`);
      initialReq.flush(createMockWbsPageResponse(generateMockWbsItems(10), totalItems, 10));

      // We should initially see concurrencyLimit (2) page requests
      const page1Req = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=${pageSize}`);
      const page2Req = httpTestingController.expectOne(`${baseUri}?pageIndex=1&pageSize=${pageSize}`);
      // No more requests should be pending yet (concurrencyLimit = 2)
      httpTestingController
        .match((req) => req.url.includes(`pageIndex=2`))
        .forEach(() => {
          fail('Page index 2 request should not be made until earlier pages complete');
        });

      // Flush the first page request
      page1Req.flush(createMockWbsPageResponse(generateMockWbsItems(pageSize, 'page1-'), totalItems, pageSize));
      // Now we should see the request for page index 2
      const page3Req = httpTestingController.expectOne(`${baseUri}?pageIndex=2&pageSize=${pageSize}`);

      // Flush remaining requests
      page2Req.flush(createMockWbsPageResponse(generateMockWbsItems(pageSize, 'page2-'), totalItems, pageSize));
      page3Req.flush(
        createMockWbsPageResponse(generateMockWbsItems(totalItems - 2 * pageSize, 'page3-'), totalItems, pageSize)
      );

      // The done() in the subscribe callback will confirm completion
    });

    it('should handle errors in page requests gracefully', () => {
      const totalItems = 1000; // 2 pages with pageSize 500
      const pageSize = 500;
      let results: WbsItemDto[] = null;

      service.getWbsItems().subscribe((res) => {
        results = res;
      });

      const initialReq = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=10`);
      initialReq.flush(createMockWbsPageResponse(generateMockWbsItems(10), totalItems, 10));

      // Page index 0 request - successful
      const page1Req = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=${pageSize}`);
      page1Req.flush(createMockWbsPageResponse(generateMockWbsItems(pageSize, 'page1-'), totalItems, pageSize));

      // Page index 1 request - error
      const page2Req = httpTestingController.expectOne(`${baseUri}?pageIndex=1&pageSize=${pageSize}`);
      page2Req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

      // We should still get the items from page index 0
      expect(results).toBeDefined();
      expect(results.length).toBe(pageSize); // Only the successful page
      expect(results.every((item) => item.id.startsWith('page1-'))).toBe(true);
    });

    it('should handle empty response for specific pages', () => {
      const totalItems = 1000; // 2 pages with pageSize 500
      const pageSize = 500;
      let results: WbsItemDto[] = null;

      service.getWbsItems().subscribe((res) => {
        results = res;
      });

      const initialReq = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=10`);
      initialReq.flush(createMockWbsPageResponse(generateMockWbsItems(10), totalItems, 10));

      // Page index 0 request - successful
      const page1Req = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=${pageSize}`);
      page1Req.flush(createMockWbsPageResponse(generateMockWbsItems(pageSize, 'page1-'), totalItems, pageSize));

      // Page index 1 request - success but with empty items array
      const page2Req = httpTestingController.expectOne(`${baseUri}?pageIndex=1&pageSize=${pageSize}`);
      page2Req.flush(createMockWbsPageResponse([], totalItems, pageSize));

      // We should still get the items from page index 0
      expect(results).toBeDefined();
      expect(results.length).toBe(pageSize); // Only the successful page
      expect(results.every((item) => item.id.startsWith('page1-'))).toBe(true);
    });

    it('should handle response with no items object for one request', () => {
      const totalItems = 15;
      const pageSize = 500;
      let results: WbsItemDto[] = null;

      service.getWbsItems().subscribe((res) => {
        results = res;
      });

      const initialReq = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=10`);
      initialReq.flush(createMockWbsPageResponse(generateMockWbsItems(10), totalItems, 10));

      const page1Req = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=${pageSize}`);
      const mockPage1Response = createMockWbsPageResponse(generateMockWbsItems(5), totalItems, 5);
      mockPage1Response.items = undefined; // Simulate no items object
      page1Req.flush(mockPage1Response);

      expect(results).toBeDefined();
      expect(results.length).toBe(0);
    });

    it('should handle response with no items object for two concurrent requests', () => {
      const totalItems = 515;
      const pageSize = 500;
      let results: WbsItemDto[] = null;

      service.getWbsItems().subscribe((res) => {
        results = res;
      });

      const initialReq = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=10`);
      initialReq.flush(createMockWbsPageResponse(generateMockWbsItems(10), totalItems, 10));

      // Page index 0 request - successful
      const page1Req = httpTestingController.expectOne(`${baseUri}?pageIndex=0&pageSize=${pageSize}`);
      page1Req.flush(createMockWbsPageResponse(generateMockWbsItems(pageSize, 'page1-'), totalItems, pageSize));

      // Page index 1 request - success but with no items object
      const page2Req = httpTestingController.expectOne(`${baseUri}?pageIndex=1&pageSize=${pageSize}`);
      const mockPage2Response = createMockWbsPageResponse(generateMockWbsItems(5), totalItems, 5);
      mockPage2Response.items = undefined; // Simulate no items object
      page2Req.flush(mockPage2Response);

      // We should still get the items from page index 0
      expect(results).toBeDefined();
      expect(results.length).toBe(500);
    });
  });

  describe('batchAdd', () => {
    it('should post wbs items and return added items when given a list of wbs items', () => {
      const wbsItem1 = Object.assign(new WbsItemDto(), { id: 'item-1', code: 'C1', name: 'Item 1' });
      const wbsItem2 = Object.assign(new WbsItemDto(), { id: 'item-2', code: 'C2', name: 'Item 2' });

      let results = [];
      service.batchAdd([wbsItem1, wbsItem2]).subscribe((result) => {
        results = results.concat(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/batchadd`);
      testRequest.flush([wbsItem1, wbsItem2]);

      expect(results.length).toBe(2);
      expect(results[0]).toEqual(wbsItem1);
      expect(results[1]).toEqual(wbsItem2);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/batchadd`);
      expect(testRequest.request.body).toEqual([wbsItem1, wbsItem2]);
    });
  });

  describe('used CRUD operations', () => {
    it('should post a WBS item with the configured language when adding', () => {
      const item = wbs('item-1');
      localStorage.setItem('languageId', 'fr-CA');

      service.add(item).subscribe();

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/`);
      testRequest.flush(item);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(item);
      expect(testRequest.request.headers.get('Accept-Language')).toEqual('fr-CA');
    });

    it('should patch a WBS item when updating', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'Updated WBS item');

      service.update('item-1', patch).subscribe();

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/item-1`);
      testRequest.flush(wbs('item-1', '', 'Updated WBS item'));

      expect(testRequest.request.method).toEqual('PATCH');
      expect(testRequest.request.body).toEqual(patch.items);
    });

    it('should delete a WBS item when deleting', () => {
      service.delete('item-1').subscribe();

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/item-1`);
      testRequest.flush(true);

      expect(testRequest.request.method).toEqual('DELETE');
    });

    it('should propagate errors when adding a WBS item fails', () => {
      let receivedError: unknown;

      service.add(wbs('item-1')).subscribe({ error: (error) => (receivedError = error) });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/`);
      testRequest.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

      expect(receivedError).toEqual(expect.objectContaining({ status: 500 }));
    });

    it('should propagate errors when updating a WBS item fails', () => {
      const patch = new JsonPatch();
      patch.replace('name', 'Updated WBS item');
      let receivedError: unknown;

      service.update('item-1', patch).subscribe({ error: (error) => (receivedError = error) });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/item-1`);
      testRequest.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

      expect(receivedError).toEqual(expect.objectContaining({ status: 500 }));
    });

    it('should propagate errors when deleting a WBS item fails', () => {
      let receivedError: unknown;

      service.delete('item-1').subscribe({ error: (error) => (receivedError = error) });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/item-1`);
      testRequest.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

      expect(receivedError).toEqual(expect.objectContaining({ status: 500 }));
    });
  });

  describe('getAllWbsEstimateIntersects', () => {
    it('should return all intersects for a given estimate id when called', () => {
      const dto = Object.assign(new WbsEstimateIntersectDto(), { estimateId: '1', wbsTypeId: 'type-1' });

      const results = [];
      service.getAllWbsEstimateIntersects(dto.estimateId).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/getweis/${dto.estimateId}`);
      testRequest.flush([dto]);

      expect(results.length).toBe(1);
      expect(results[0].length).toBe(1);
      expect(results[0][0].estimateId).toBe('1');
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/getweis/${dto.estimateId}`);
    });
  });

  describe('addOrUpdateWbsEstimateIntersects', () => {
    it('should post intersect records and return updated intersects when given a list of intersects', () => {
      const toSend = Object.assign(new WbsEstimateIntersectDto(), { estimateId: 'est-1', wbsTypeId: 'type-1' });

      const results = [];
      service.addOrUpdateWbsEstimateIntersects([toSend]).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/addweis`);
      testRequest.flush([toSend]);

      expect(results.length).toBe(1);
      expect(results[0].length).toBe(1);
      expect(results[0][0].estimateId).toBe('est-1');
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/addweis`);
      expect(testRequest.request.body).toEqual([toSend]);
    });
  });

  // it('should updateWbsEstimateIntersect', () => {
  //   const service: WbsService = TestBed.inject(WbsService);
  //   const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

  //   const toSend = new WbsEstimateIntersectDto();
  //   const results = [];
  //   service.addOrUpdateWbsEstimateIntersects([toSend]).subscribe(result => {
  //     results.push(result);
  //   });
  //   const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/addweis`);
  //   testRequest.flush([toSend]);

  //   expect(results.length).toBe(1);
  //   expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/addweis`);
  // });

  describe('deleteWbsEstimateIntersects', () => {
    it('should post intersect records for deletion and return true when deletion succeeds', () => {
      const toDelete = Object.assign(new WbsEstimateIntersectDto(), { estimateId: 'est-1', wbsTypeId: 'type-1' });

      let deleteResult: boolean;
      service.deleteWbsEstimateIntersects([toDelete]).subscribe((result) => {
        deleteResult = result;
      });

      const testRequest = httpTestingController.expectOne(`${config.wbsURI}/workbreakdowns/deleteweis`);
      testRequest.flush(true);

      expect(deleteResult).toBe(true);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/deleteweis`);
      expect(testRequest.request.body).toEqual([toDelete]);
    });
  });

  describe('deleteIntersectsByEstimate', () => {
    it('should send a GET request for the given estimate id and return true when deletion succeeds', () => {
      const estimateId = 'est-42';

      let deleteResult: boolean;
      service.deleteIntersectsByEstimate(estimateId).subscribe((result) => {
        deleteResult = result;
      });

      const testRequest = httpTestingController.expectOne(
        `${config.wbsURI}/workbreakdowns/deleteweis_estimate/${estimateId}`
      );
      testRequest.flush(true);

      expect(deleteResult).toBe(true);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/deleteweis_estimate/${estimateId}`);
    });
  });

  describe('restoreIntersectsByEstimate', () => {
    it('should send a GET request and return restored intersects when given an estimate id', () => {
      const estimateId = 'est-1';
      const restored = Object.assign(new WbsEstimateIntersectDto(), { estimateId, wbsTypeId: 'type-1' });

      const results = [];
      service.restoreIntersectsByEstimate(estimateId).subscribe((result) => {
        results.push(result);
      });

      const testRequest = httpTestingController.expectOne(
        `${config.wbsURI}/workbreakdowns/restoreweis_estimate/${estimateId}`
      );
      testRequest.flush([restored]);

      expect(results.length).toBe(1);
      expect(results[0].length).toBe(1);
      expect(results[0][0].estimateId).toBe(estimateId);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(`${config.wbsURI}/workbreakdowns/restoreweis_estimate/${estimateId}`);
    });
  });
});

import { TestBed } from '@angular/core/testing';

import { CostLibraryItemService } from './costlibraryitem.service';
import { HttpTestingController, provideHttpClientTesting, TestRequest } from '@angular/common/http/testing';
import { JsonPatch, JsonPatchItem } from '@hcworkspace/ecui/utils-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { ItemsPatchChunk } from './items-patch-chunk.model';
import { provideHttpClient } from '@angular/common/http';
import { ItemDto } from '../models/dto/costlibraries/item';
import { PageResponse } from '@hcworkspace/ecui/utils-common-model';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };

// Helper function to create JsonPatch instances
function createPatchWithReplaceOp(path: string, value: any): JsonPatch {
  const patch = new JsonPatch();
  patch.replace(path, value);
  return patch;
}

// Helper to generate a specified number of updates for tests
function generateUpdates(count: number): { [itemId: string]: JsonPatch } {
  const updates: { [itemId: string]: JsonPatch } = {};
  for (let i = 0; i < count; i++) {
    updates[`item-${i}`] = createPatchWithReplaceOp('name', `New Name ${i}`);
  }
  return updates;
}

function generateUpdateResults(count: number): { [itemId: string]: JsonPatchItem[] } {
  const updateResults: { [itemId: string]: JsonPatchItem[] } = {};
  for (let i = 0; i < count; i++) {
    updateResults[`item-${i}`] = createPatchWithReplaceOp('name', `New Name ${i}`).items;
  }
  return updateResults;
}

// Helper to generate mock ItemDto objects for tests
function generateMockItems(count: number, prefix: string = ''): ItemDto[] {
  return Array.from(
    { length: count },
    (_, i) =>
      ({
        id: `${prefix}item-${i}`,
        name: `Test Item ${i}`,
        description: `Description for test item ${i}`,
      }) as unknown as ItemDto
  );
}

// Helper to create a mock paging response
function createMockPagingResponse(
  items: ItemDto[],
  totalElements: number,
  pageSize: number = items.length
): PageResponse<ItemDto> {
  return {
    items,
    itemCount: items.length,
    totalElements: totalElements,
    totalPages: Math.ceil(totalElements / pageSize),
  };
}

describe(CostLibraryItemService.name, () => {
  let service: CostLibraryItemService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CostLibraryConfig, useFactory: () => config },
      ],
    });

    service = TestBed.inject(CostLibraryItemService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify(); // Verify that no unmatched requests are outstanding
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('deleteImage', () => {
    it('should delete image when file details are provided', () => {
      const costLibraryURI = `${config.costLibraryURI}/items/DeleteImage`;
      const data = new FormData();
      let result: boolean;

      service.deleteImage(data).subscribe((res) => {
        result = res;
      });

      const testRequest = httpTestingController.expectOne(costLibraryURI);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(costLibraryURI);
      testRequest.flush(true);

      expect(result).toBe(true);
    });
  });

  describe('duplicateImage', () => {
    it('should duplicate image when items are provided', () => {
      const costLibraryURI = `${config.costLibraryURI}/items/DuplicateImage`;
      const data = <any>['1', '2'];
      let result: any;

      service.duplicateImage(data).subscribe((res) => {
        result = res;
      });

      const testRequest = httpTestingController.expectOne(costLibraryURI);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(costLibraryURI);
      expect(testRequest.request.body).toEqual(data);
      testRequest.flush(data);

      expect(result).toEqual(data);
    });
  });

  describe('uploadImageAndUpdateDomain', () => {
    it('should upload image and update domain when file details are provided', () => {
      const costLibraryURI = `${config.costLibraryURI}/items/UploadImageAndUpdateDomain`;
      const data = new FormData();
      const mockImageUrl = 'https://cdn.example.com/image.png';
      let result: string;

      service.uploadImageAndUpdateDomain(data).subscribe((res) => {
        result = res;
      });

      const testRequest = httpTestingController.expectOne(costLibraryURI);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(costLibraryURI);
      testRequest.flush(mockImageUrl);

      expect(result).toBe(mockImageUrl);
    });
  });

  describe('uploadImage', () => {
    it('should upload image when file details are provided', () => {
      const costLibraryURI = `${config.costLibraryURI}/items/UploadImage`;
      const data = new FormData();
      const mockImageUrl = 'https://cdn.example.com/uploaded-image.png';
      let result: string;

      service.uploadImage(data).subscribe((res) => {
        result = res;
      });

      const testRequest = httpTestingController.expectOne(costLibraryURI);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(costLibraryURI);
      testRequest.flush(mockImageUrl);

      expect(result).toBe(mockImageUrl);
    });
  });

  describe('downloadImage', () => {
    it('should download image when image id is provided', () => {
      const imageId = '125';
      const costLibraryURI = `${config.costLibraryURI}/items/DownloadImage/${imageId}`;
      let result: ArrayBuffer;

      service.downloadImage(imageId).subscribe((res) => {
        result = res;
      });

      const testRequest = httpTestingController.expectOne(costLibraryURI);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(costLibraryURI);
      testRequest.flush([1, 2, 3, 4]);

      expect(result).toBeDefined();
    });
  });

  describe('getItemsByIds', () => {
    it('should get items by ids when ids are provided', () => {
      const costLibraryURI = `${config.costLibraryURI}/items/ItemsByIds`;
      const ids: string[] = ['Id1', 'Id2'];
      const mockItems = generateMockItems(2);
      let result: ItemDto[];

      service.getItemsByIds(ids).subscribe((res) => {
        result = res;
      });

      const testRequest = httpTestingController.expectOne(costLibraryURI);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(costLibraryURI);
      expect(testRequest.request.body).toEqual(ids);
      testRequest.flush(mockItems);

      expect(result).toEqual(mockItems);
      expect(result.length).toBe(2);
    });
  });

  describe('add', () => {
    it('should POST the item to the base endpoint and return the saved record when called', () => {
      const baseUri = `${config.costLibraryURI}/items/`;
      const toAdd = generateMockItems(1)[0];
      let result: ItemDto;

      service.add(toAdd).subscribe((res) => (result = res));

      const testRequest = httpTestingController.expectOne(baseUri);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(toAdd);
      testRequest.flush(toAdd);

      expect(result).toEqual(toAdd);
    });
  });

  describe('update', () => {
    it('should PATCH the item with the provided patch when called', () => {
      const patch = createPatchWithReplaceOp('name', 'renamed');

      service.update<ItemDto>('item-1', patch).subscribe();

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/items/item-1`);
      expect(testRequest.request.method).toEqual('PATCH');
      expect(testRequest.request.body).toEqual(patch.items);
      testRequest.flush({});
    });
  });

  describe('delete', () => {
    it('should send a DELETE request and return the result when called', () => {
      let deleteResult: boolean;

      service.delete('item-1').subscribe((res) => (deleteResult = res));

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/items/item-1`);
      expect(testRequest.request.method).toEqual('DELETE');
      testRequest.flush(true);

      expect(deleteResult).toBe(true);
    });
  });

  describe('restore', () => {
    it('should GET the restore endpoint and return the restored item when called', () => {
      const restored = generateMockItems(1)[0];
      let result: ItemDto;

      service.restore<ItemDto>('item-1').subscribe((res) => (result = res));

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/items/item-1/restore`);
      expect(testRequest.request.method).toEqual('GET');
      testRequest.flush(restored);

      expect(result).toEqual(restored);
    });
  });

  describe('patchItems', () => {
    const patchItemsUri = `${config.costLibraryURI}/items`;

    it('should return empty array for empty updates', () => {
      const emptyUpdates = {};
      let results: ItemsPatchChunk[] = [];

      service.patchItems(emptyUpdates).subscribe((chunks) => {
        results = chunks;
      });

      // No HTTP requests should be made
      httpTestingController.expectNone(patchItemsUri);

      expect(results).toEqual([]);
    });

    it('should handle single chunk updates successfully', () => {
      // Create some test patches
      const patches1 = createPatchWithReplaceOp('name', 'New Name 1');
      const patches2 = createPatchWithReplaceOp('price', 99.99);

      const updates = {
        'item-1': patches1,
        'item-2': patches2,
      };
      const updateResults = {
        'item-1': patches1.items,
        'item-2': patches2.items,
      };
      let results: ItemsPatchChunk[] = [];

      service.patchItems(updates).subscribe((chunks) => {
        results = chunks;
      });

      // Should have one PATCH request
      const req = httpTestingController.expectOne(patchItemsUri);
      expect(req.request.method).toEqual('PATCH');

      // Simulate successful response
      req.flush({});

      // Verify results
      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].chunkIndex).toBe(0);
      expect(results[0].chunkSize).toBe(2); // Two items in the batch
      expect(results[0].patches).toEqual(updateResults);
      expect(results[0].errorMessage).toBeNull();
    });

    it('should split updates into multiple chunks when exceeding the max batch size', () => {
      const updates = generateUpdates(250); // 200 for 1st chunk, 50 for 2nd
      let results: ItemsPatchChunk[];

      service.patchItems(updates).subscribe((chunks) => {
        results = chunks;
      });

      const requests = httpTestingController.match(patchItemsUri);
      expect(requests.length).toBe(2); // Expect two HTTP requests for two chunks

      // Simulate successful responses for both requests
      // The order of flushing might not matter if the final results are sorted by chunkIndex
      requests[0].flush({ success: true, details: 'chunk 0 processed' });
      requests[1].flush({ success: true, details: 'chunk 1 processed' });

      expect(results).toBeDefined();
      expect(results.length).toBe(2);

      // Sort results by chunkIndex for consistent assertions as processing order might vary
      results.sort((a, b) => a.chunkIndex - b.chunkIndex);

      expect(results[0].chunkIndex).toBe(0);
      expect(results[0].chunkSize).toBe(200);
      expect(Object.keys(results[0].patches).length).toBe(200);
      expect(results[0].errorMessage).toBeNull();

      expect(results[1].chunkIndex).toBe(1);
      expect(results[1].chunkSize).toBe(50);
      expect(Object.keys(results[1].patches).length).toBe(50);
      expect(results[1].errorMessage).toBeNull();
    });

    it('should handle a single batch failure', () => {
      const updates = generateUpdates(5); // Single chunk
      const updateResults = generateUpdateResults(5);

      let results: ItemsPatchChunk[];
      const mockErrorMessage = 'Server failure!';

      service.patchItems(updates).subscribe((res) => (results = res));

      const req = httpTestingController.expectOne(patchItemsUri);
      expect(req.request.method).toBe('PATCH');
      // Simulate an error response
      req.flush(mockErrorMessage, { status: 500, statusText: 'Internal Server Error' });

      expect(results).toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].chunkIndex).toBe(0);
      expect(results[0].chunkSize).toBe(5);
      expect(results[0].patches).toEqual(updateResults);
      expect(results[0].errorMessage).toBe(mockErrorMessage);
    });

    it('should handle errors in a batch and continue processing other batches', () => {
      // Create 250 items to get multiple batches
      const updates: { [itemId: string]: JsonPatch } = {};
      for (let i = 0; i < 250; i++) {
        const itemId = `item-${i}`;
        updates[itemId] = createPatchWithReplaceOp('name', `Item ${i}`);
      }

      let results: ItemsPatchChunk[] = [];

      service.patchItems(updates).subscribe((chunks) => {
        results = chunks;
      });

      // Should have two PATCH requests
      const requests = httpTestingController.match(patchItemsUri);

      expect(requests.length).toBe(2);

      const mockErrorMessage = 'Validation failed!';
      requests[0].flush(mockErrorMessage, {
        status: 400,
        statusText: 'Bad Request',
      });

      // Simulate success for the second batch
      requests[1].flush({});

      // Verify results
      expect(results.length).toBe(2);

      // First batch should have error
      expect(results[0].chunkIndex).toBe(0);
      expect(results[0].errorMessage).not.toBeNull();
      expect(results[0].errorMessage).toBe(mockErrorMessage);

      // Second batch should be successful
      expect(results[1].chunkIndex).toBe(1);
      expect(results[1].errorMessage).toBeNull();
    });

    it('should handle mixed success and failure across multiple batches', () => {
      service.patchItemsMax = 1; // 3 items = 3 batches for simplicity
      const updates = generateUpdates(3);
      const updateResults = generateUpdateResults(3);
      let results: ItemsPatchChunk[] | undefined;
      const mockErrorMessage = 'Server failure!';

      service.patchItems(updates).subscribe((res) => (results = res));

      const requests = httpTestingController.match(patchItemsUri);
      // With concurrency, all 3 requests should be initiated
      expect(requests.length).toBe(3);

      // Assuming `requests` array order corresponds to chunk 0, 1, 2.
      // This holds because `from(arrayOfObservables)` emits in order.
      requests[0].flush({ successData: 'chunk0_ok' }); // Chunk 0 for item-0
      requests[1].flush(mockErrorMessage, { status: 400, statusText: 'Bad Request' }); // Chunk 1 for item-1
      requests[2].flush({ successData: 'chunk2_ok' }); // Chunk 2 for item-2

      expect(results).toBeDefined();
      expect(results.length).toBe(3);

      results.sort((a, b) => a.chunkIndex - b.chunkIndex); // Ensure order

      expect(results[0].errorMessage).toBeNull();
      expect(results[0].patches['item-0']).toEqual(updateResults['item-0']);

      expect(results[1].errorMessage).toBe(mockErrorMessage);
      expect(results[1].patches['item-1']).toEqual(updateResults['item-1']);

      expect(results[2].errorMessage).toBeNull();
      expect(results[2].patches['item-2']).toEqual(updateResults['item-2']);
    });

    it('should correctly identify items in failed batches', () => {
      // Create specific updates to track
      const patches1 = createPatchWithReplaceOp('name', 'New Name 1');
      const patches2 = createPatchWithReplaceOp('price', 99.99);

      const updates = {
        'item-1': patches1,
        'item-2': patches2,
      };

      const updateResults = {
        'item-1': patches1.items,
        'item-2': patches2.items,
      };

      let results: ItemsPatchChunk[] = [];

      service.patchItems(updates).subscribe((chunks) => {
        results = chunks;
      });

      // Should have one PATCH request
      const req = httpTestingController.expectOne(patchItemsUri);
      expect(req.request.method).toEqual('PATCH');

      const mockErrorMessage = 'Validation failed!';
      req.flush(mockErrorMessage, {
        status: 400,
        statusText: 'Bad Request',
      });

      // Verify failed items are identified
      expect(results.length).toBe(1);
      expect(results[0].errorMessage).toBe(mockErrorMessage);
      expect(Object.keys(results[0].patches)).toEqual(['item-1', 'item-2']);

      // The original patches should be preserved in the result
      expect(results[0].patches).toEqual(updateResults);
    });

    it('should respect concurrencyLimit when making requests', (done) => {
      service.patchItemsMax = 1; // 7 items => 7 batches
      service.concurrencyLimit = 3; // Concurrency of 3
      const totalItems = 7;
      const updates = generateUpdates(totalItems);
      let finalResults: ItemsPatchChunk[] | undefined;

      service.patchItems(updates).subscribe((res) => {
        finalResults = res;
        expect(finalResults).toBeDefined();
        if (!finalResults) {
          done.fail();
          return;
        }
        expect(finalResults.length).toBe(totalItems);
        finalResults.forEach((r) => expect(r.errorMessage).toBeNull()); // Expecting all to succeed for this flow
        done();
      });

      const allSentRequests: TestRequest[] = [];
      let madeRequests = 0;

      // Phase 1: Expect initial concurrent requests
      const req = httpTestingController.match(patchItemsUri);
      allSentRequests.push(...req);
      madeRequests += req.length;

      expect(madeRequests).toBe(service.concurrencyLimit);

      let flushedRequests = 0;
      // Phase 2: As requests are flushed, new ones should be triggered
      // This loop runs for items that will trigger a new request (totalItems - service.concurrencyLimit) times
      for (let i = 0; i < totalItems - service.concurrencyLimit; i++) {
        // Flush the oldest non-flushed request from the current concurrent set
        expect(allSentRequests[flushedRequests]).toBeDefined();
        allSentRequests[flushedRequests].flush({ success: `Response for original item ${flushedRequests}` });
        flushedRequests++;

        // Expect one new request to be made
        const nextReq = httpTestingController.expectOne(patchItemsUri);
        allSentRequests.push(nextReq);
        madeRequests++;
      }
      expect(madeRequests).toBe(totalItems);

      // Phase 3: Flush any remaining requests (the last set of concurrent operations)
      for (let i = flushedRequests; i < totalItems; i++) {
        expect(allSentRequests[i]).toBeDefined();
        allSentRequests[i].flush({ success: `Response for original item ${i}` });
      }
      // The `done()` in subscribe will confirm completion.
    });
  });

  describe('getItemsByLibraryId', () => {
    const libraryId = 'library-123';
    const baseUri = `${config.costLibraryURI}/items/library/${libraryId}/`;

    it('should return empty array when no items found', () => {
      let results: ItemDto[] = null;

      service.getItemsByLibraryId(libraryId).subscribe((res) => {
        results = res;
      });
      // First request to get total count
      const req = httpTestingController.expectOne(`${baseUri}?pageSize=10&pageNumber=1`);
      expect(req.request.method).toEqual('GET');

      // Return empty first page
      const emptyResponse = createMockPagingResponse([], 0);
      req.flush(emptyResponse);

      expect(results).toEqual([]);
    });

    it('should fetch all items in a single page when total items <= pageSize', () => {
      const mockItems = generateMockItems(15);
      const totalItems = mockItems.length;
      let results: ItemDto[] = null;

      service.getItemsByLibraryId(libraryId).subscribe((res) => {
        results = res;
      });
      // First request to get total count (with small pageSize)
      const initialReq = httpTestingController.expectOne(`${baseUri}?pageSize=10&pageNumber=1`);
      expect(initialReq.request.method).toEqual('GET');
      initialReq.flush(createMockPagingResponse(mockItems.slice(0, Math.min(10, mockItems.length)), totalItems));

      // Second request to get all items with normal pageSize
      const fullPageReq = httpTestingController.expectOne(`${baseUri}?pageSize=500&pageNumber=1`);
      expect(fullPageReq.request.method).toEqual('GET');
      fullPageReq.flush(createMockPagingResponse(mockItems, totalItems));

      expect(results).toEqual(mockItems);
    });

    it('should fetch multiple pages when items exceed pageSize', () => {
      // Create 1200 items to get multiple pages
      const totalItems = 1200;
      const pageSize = 500;
      const totalPages = 3; // 1200 / 500 = 3 (ceiling)

      let results: ItemDto[] = null;

      service.getItemsByLibraryId(libraryId).subscribe((res) => {
        results = res;
      });
      // First request to get total count
      const initialReq = httpTestingController.expectOne(`${baseUri}?pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10, 'initial-'), totalItems, 10));

      // Three page requests should follow with pageSize=500
      const pageRequests = [];
      for (let i = 1; i <= totalPages; i++) {
        const pageReq = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=${i}`);
        expect(pageReq.request.method).toEqual('GET');
        pageReq.flush(
          createMockPagingResponse(
            generateMockItems(i === totalPages ? totalItems - pageSize * (totalPages - 1) : pageSize, `page${i}-`),
            totalItems,
            pageSize
          )
        );
        pageRequests.push(pageReq);
      }

      // Verify that we processed the expected number of pages
      expect(pageRequests.length).toBe(totalPages);

      // Verify we have the correct number of results
      expect(results).toBeDefined();
      expect(results.length).toBe(totalItems);

      // Check for items from different pages to ensure we merged correctly
      expect(results.some((item) => item.id.startsWith('page1-'))).toBe(true);
      expect(results.some((item) => item.id.startsWith('page2-'))).toBe(true);
      expect(results.some((item) => item.id.startsWith('page3-'))).toBe(true);
    });

    it('should respect the concurrency limit when fetching multiple pages', (done) => {
      const totalItems = 1500; // 3 pages with pageSize 500
      const pageSize = 500;
      service.concurrencyLimit = 2; // Only allow 2 concurrent requests

      service.getItemsByLibraryId(libraryId).subscribe((res) => {
        expect(res.length).toBe(totalItems);
        done();
      });
      // First request to get metadata
      const initialReq = httpTestingController.expectOne(`${baseUri}?pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10), totalItems, 10));

      // We should initially see concurrencyLimit (2) page requests
      const page1Req = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=1`);
      const page2Req = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=2`);
      // No more requests should be pending yet (concurrencyLimit = 2)
      httpTestingController
        .match((req) => req.url.includes(`pageNumber=3`))
        .forEach(() => {
          fail('Page 3 request should not be made until earlier pages complete');
        });

      // Flush the first page request
      page1Req.flush(createMockPagingResponse(generateMockItems(pageSize, 'page1-'), totalItems, pageSize));
      // Now we should see the request for page 3
      const page3Req = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=3`);

      // Flush remaining requests
      page2Req.flush(createMockPagingResponse(generateMockItems(pageSize, 'page2-'), totalItems, pageSize));
      page3Req.flush(
        createMockPagingResponse(generateMockItems(totalItems - 2 * pageSize, 'page3-'), totalItems, pageSize)
      );

      // The done() in the subscribe callback will confirm completion
    });

    it('should handle errors in page requests gracefully', () => {
      const totalItems = 1000; // 2 pages with pageSize 500
      const pageSize = 500;
      let results: ItemDto[] = null;

      service.getItemsByLibraryId(libraryId).subscribe((res) => {
        results = res;
      });

      // First request to get total count
      const initialReq = httpTestingController.expectOne(`${baseUri}?pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10), totalItems, 10));

      // Page 1 request - successful
      const page1Req = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=1`);
      page1Req.flush(createMockPagingResponse(generateMockItems(pageSize, 'page1-'), totalItems, pageSize));

      // Page 2 request - error
      const page2Req = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=2`);
      page2Req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });

      // We should still get the items from page 1
      expect(results).toBeDefined();
      expect(results.length).toBe(pageSize); // Only the successful page
      expect(results.every((item) => item.id.startsWith('page1-'))).toBe(true);
    });

    it('should handle empty response for specific pages', () => {
      const totalItems = 1000; // 2 pages with pageSize 500
      const pageSize = 500;
      let results: ItemDto[] = null;

      service.getItemsByLibraryId(libraryId).subscribe((res) => {
        results = res;
      });

      // First request to get total count
      const initialReq = httpTestingController.expectOne(`${baseUri}?pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10), totalItems, 10));

      // Page 1 request - successful
      const page1Req = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=1`);
      page1Req.flush(createMockPagingResponse(generateMockItems(pageSize, 'page1-'), totalItems, pageSize));

      // Page 2 request - success but with empty items array
      const page2Req = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=2`);
      page2Req.flush(createMockPagingResponse([], totalItems, pageSize));

      // We should still get the items from page 1
      expect(results).toBeDefined();
      expect(results.length).toBe(pageSize); // Only the successful page
      expect(results.every((item) => item.id.startsWith('page1-'))).toBe(true);
    });

    it('should handle response with no items object for one request', () => {
      const totalItems = 15;
      const pageSize = 500;
      let results: ItemDto[] = null;

      service.getItemsByLibraryId(libraryId).subscribe((res) => {
        results = res;
      });

      // First request to get total count
      const initialReq = httpTestingController.expectOne(`${baseUri}?pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10), totalItems, 10));

      // Page 1 request - failed
      const page1Req = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=1`);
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
      let results: ItemDto[] = null;

      service.getItemsByLibraryId(libraryId).subscribe((res) => {
        results = res;
      });

      // First request to get total count
      const initialReq = httpTestingController.expectOne(`${baseUri}?pageSize=10&pageNumber=1`);
      initialReq.flush(createMockPagingResponse(generateMockItems(10), totalItems, 10));

      // Page 1 request - successful
      const page1Req = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=1`);
      page1Req.flush(createMockPagingResponse(generateMockItems(pageSize, 'page1-'), totalItems, pageSize));

      // Page 2 request - success but with empty items array
      const page2Req = httpTestingController.expectOne(`${baseUri}?pageSize=${pageSize}&pageNumber=2`);
      const mockPage2Response = createMockPagingResponse(generateMockItems(5), totalItems, 5);
      mockPage2Response.items = undefined; // Simulate no items object
      page2Req.flush(mockPage2Response);

      // We should still get the items from page 1
      expect(results).toBeDefined();
      expect(results.length).toBe(500);
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CostLibraryItemService } from './costlibraryitem.service';
import { HttpTestingController, provideHttpClientTesting, TestRequest } from '@angular/common/http/testing';
import { CrudServiceStub, JsonPatch } from '@hcworkspace/ecui/utils-common';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { DuplicateImage } from '../models/viewmodel/duplicateImage';
import { ItemsPatchChunk } from './items-patch-chunk.model';
import { provideHttpClient } from '@angular/common/http';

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

describe(CostLibraryItemService.name, () => {
  let service: CostLibraryItemService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CostLibraryConfig, useFactory: () => config },
      ]
    });

    service = TestBed.inject(CostLibraryItemService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify(); // Verify that no unmatched requests are outstanding
  })

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should check checkWbsIsInUse', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/items/CheckWbsIsInUse`;

    const results = [];
    const data = <any>['1', '2'];
    service.checkWbsIsInUse(data).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(costLibraryURI, data);
    testRequest.flush({ inUse: false });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].isUse).toBeFalsy();

    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(costLibraryURI);
  });
  
  xit('getFile', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/items/test`;

    const results = [];
    const data = '';
    service.getFile(data).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(costLibraryURI);
    testRequest.flush({ url: new Blob() });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
  });

  it('deleteImage', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/items/DeleteImage`;

    const results = [];
    const data = new FormData();
    service.deleteImage(data).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(costLibraryURI);
    testRequest.flush({ result: true });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
  });

  it('duplicate image', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/items/DuplicateImage`;

    const results = [];
    const data = <any>['1', '2'];
    service.duplicateImage(data).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(costLibraryURI, data);
    testRequest.flush({ inUse: false });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);

    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(costLibraryURI);
  });

  it('UploadImageAndUpdateDomain', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/items/UploadImageAndUpdateDomain`;

    const results = [];
    const data = new FormData();
    service.uploadImageAndUpdateDomain(data).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(costLibraryURI);
    testRequest.flush('');

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(testRequest.request.method).toEqual('POST');
  });

  it('uploadImage', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/items/UploadImage`;

    const results = [];
    const data = new FormData();
    service.uploadImage(data).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(costLibraryURI);
    testRequest.flush('');

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(testRequest.request.method).toEqual('POST');
  });

  it('downloadImage', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/items/DownloadImage/125`;

    const results = [];
    service.downloadImage('125').subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(costLibraryURI);
    testRequest.flush([]);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
  });

  it('getItemsByIds', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/items/ItemsByIds`;

    const results = [];
    const data : string[] = ["Id1","Id2"];
    service.getItemsByIds(data).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(costLibraryURI);
    testRequest.flush('');

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
  });

  it('updateItemsByIds', () => {
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/items/BatchUpdate`;

    const results = [];
    let itemsToUpdate: { [itemId: string]: any } = {};
    let itemPatches = new JsonPatch();
    itemPatches.replace('conversion', 5);
    itemsToUpdate['ID1'] = itemPatches.items;
    service.updateItemsByIds(itemsToUpdate).subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(costLibraryURI);
    testRequest.flush('');

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
  });

  describe('patchItems', () => {
    const patchItemsUri = `${config.costLibraryURI}/items`;

    it('should return empty array for empty updates', () => {      
      const emptyUpdates = {};
      let results: ItemsPatchChunk[] = [];
      
      service.patchItems(emptyUpdates).subscribe(chunks => {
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
        'item-2': patches2
      };
      
      let results: ItemsPatchChunk[] = [];
      
      service.patchItems(updates).subscribe(chunks => {
        results = chunks;
      });
      
      // Should have one PATCH request
      const req = httpTestingController.expectOne(patchItemsUri);
      expect(req.request.method).toEqual('PATCH');
      
      // Simulate successful response
      req.flush({});
      
      // Verify results
      expect(results).withContext('Results should be defined').toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].chunkIndex).toBe(0);
      expect(results[0].chunkSize).toBe(2); // Two items in the batch
      expect(results[0].patches).toEqual(updates);
      expect(results[0].errorMessage).toBeNull();
    });

    it('should split updates into multiple chunks when exceeding the max batch size', () => {
      const updates = generateUpdates(250); // 200 for 1st chunk, 50 for 2nd
      let results: ItemsPatchChunk[];
      
      service.patchItems(updates).subscribe(chunks => {
        results = chunks;
      });
      
      const requests = httpTestingController.match(patchItemsUri);
      expect(requests.length).toBe(2); // Expect two HTTP requests for two chunks
      
      // Simulate successful responses for both requests
      // The order of flushing might not matter if the final results are sorted by chunkIndex
      requests[0].flush({ success: true, details: 'chunk 0 processed' });
      requests[1].flush({ success: true, details: 'chunk 1 processed' });
      
      expect(results).withContext('Results should be defined').toBeDefined();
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
      let results: ItemsPatchChunk[];
      const mockErrorMessage = 'Server failure!';

      service.patchItems(updates).subscribe(res => results = res);

      const req = httpTestingController.expectOne(patchItemsUri);
      expect(req.request.method).toBe('PATCH');
      // Simulate an error response
      req.flush(mockErrorMessage, { status: 500, statusText: 'Internal Server Error' });

      expect(results).withContext('Results should be defined after error').toBeDefined();
      expect(results.length).toBe(1);
      expect(results[0].chunkIndex).toBe(0);
      expect(results[0].chunkSize).toBe(5);
      expect(results[0].patches).toEqual(updates);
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
      
      service.patchItems(updates).subscribe(chunks => {
        results = chunks;
      });
            
      // Should have two PATCH requests
      const requests = httpTestingController.match(patchItemsUri);
      
      expect(requests.length).toBe(2);
      
      const mockErrorMessage = 'Validation failed!';
      requests[0].flush(
        mockErrorMessage,
        { 
          status: 400, 
          statusText: 'Bad Request'
        }
      );
      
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
      let results: ItemsPatchChunk[] | undefined;
      const mockErrorMessage = 'Server failure!';

      service.patchItems(updates).subscribe(res => results = res);

      const requests = httpTestingController.match(patchItemsUri);
      // With concurrency, all 3 requests should be initiated
      expect(requests.length).toBe(3); 

      // Assuming `requests` array order corresponds to chunk 0, 1, 2.
      // This holds because `from(arrayOfObservables)` emits in order.
      requests[0].flush({ successData: 'chunk0_ok' }); // Chunk 0 for item-0
      requests[1].flush(mockErrorMessage, { status: 400, statusText: 'Bad Request' }); // Chunk 1 for item-1
      requests[2].flush({ successData: 'chunk2_ok' }); // Chunk 2 for item-2
      
      expect(results).withContext('Results should be defined').toBeDefined();
      expect(results.length).toBe(3);

      results.sort((a, b) => a.chunkIndex - b.chunkIndex); // Ensure order

      expect(results[0].errorMessage).toBeNull();
      expect(results[0].patches['item-0']).toEqual(updates['item-0']);

      expect(results[1].errorMessage).toBe(mockErrorMessage);
      expect(results[1].patches['item-1']).toEqual(updates['item-1']);
      
      expect(results[2].errorMessage).toBeNull();
      expect(results[2].patches['item-2']).toEqual(updates['item-2']);
    });
    
    it('should correctly identify items in failed batches', () => {      
      // Create specific updates to track
      const patches1 = createPatchWithReplaceOp('name', 'New Name 1');
      const patches2 = createPatchWithReplaceOp('price', 99.99);
      
      const updates = {
        'item-1': patches1,
        'item-2': patches2
      };
      
      let results: ItemsPatchChunk[] = [];
      
      service.patchItems(updates).subscribe(chunks => {
        results = chunks;
      });
      
      // Should have one PATCH request
      const req = httpTestingController.expectOne(patchItemsUri);
      expect(req.request.method).toEqual('PATCH');
      
      const mockErrorMessage = 'Validation failed!';
      req.flush(
        mockErrorMessage,
        { 
          status: 400, 
          statusText: 'Bad Request'
        }
      );
      
      // Verify failed items are identified
      expect(results.length).toBe(1);
      expect(results[0].errorMessage).toBe(mockErrorMessage);
      expect(Object.keys(results[0].patches)).toEqual(['item-1', 'item-2']);
      
      // The original patches should be preserved in the result
      expect(results[0].patches).toEqual(updates);
    });
    
    it('should respect concurrencyLimit when making requests', (done: DoneFn) => {
        service.patchItemsMax = 1; // 7 items => 7 batches
        service.concurrencyLimit = 3;     // Concurrency of 3
        const totalItems = 7;
        const updates = generateUpdates(totalItems);
        let finalResults: ItemsPatchChunk[] | undefined;
    
        service.patchItems(updates).subscribe(res => {
          finalResults = res;
          expect(finalResults)
            .withContext('Final results should be defined')
            .toBeDefined();
          if (!finalResults) { 
            done.fail(); return; 
          }
          expect(finalResults.length).toBe(totalItems);
          finalResults.forEach(r => expect(r.errorMessage).toBeNull()); // Expecting all to succeed for this flow
          done();
        });
    
        const allSentRequests: TestRequest[] = [];
        let madeRequests = 0;
            
        // Phase 1: Expect initial concurrent requests
        const req = httpTestingController.match(patchItemsUri);
        allSentRequests.push(...req);
        madeRequests += req.length;
        
        expect(madeRequests)
          .withContext(`Initially ${service.concurrencyLimit} requests should be made`)
          .toBe(service.concurrencyLimit)
    
        let flushedRequests = 0;
        // Phase 2: As requests are flushed, new ones should be triggered
        // This loop runs for items that will trigger a new request (totalItems - service.concurrencyLimit) times
        for (let i = 0; i < totalItems - service.concurrencyLimit; i++) {
          // Flush the oldest non-flushed request from the current concurrent set
          expect(allSentRequests[flushedRequests])
            .withContext(`Request to flush (index ${flushedRequests}) should exist`)
            .toBeDefined();
          allSentRequests[flushedRequests].flush({ success: `Response for original item ${flushedRequests}` });
          flushedRequests++;
    
          // Expect one new request to be made
          const nextReq = httpTestingController.expectOne(patchItemsUri);
          allSentRequests.push(nextReq);
          madeRequests++;
        }
        expect(madeRequests)
          .withContext('All requests should have been initiated')
          .toBe(totalItems);
    
        // Phase 3: Flush any remaining requests (the last set of concurrent operations)
        for (let i = flushedRequests; i < totalItems; i++) {
          expect(allSentRequests[i])
            .withContext(`Request to flush (index ${i}) should exist`)
            .toBeDefined();
          allSentRequests[i].flush({ success: `Response for original item ${i}` });
        }
        // The `done()` in subscribe will confirm completion.
      });
    });
});

export class CostLibraryItemServiceStub extends CrudServiceStub {
  static provide() { return { provide: CostLibraryItemService, useFactory: () => new CostLibraryItemServiceStub() } }

  duplicateImage(items: DuplicateImage) { return of({ items: undefined }) }
  patchItems(updates: { [itemId: string]: JsonPatch }) { return of([]) }
}
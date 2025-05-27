import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CostLibraryItemService } from './costlibraryitem.service';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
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

describe(CostLibraryItemService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CostLibraryConfig, useFactory: () => config },
      ]
    })
  );

  it('should be created', () => {
    const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
    expect(service).toBeTruthy();
  });

  it('should check checkWbsIsInUse', () => {
    const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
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
    const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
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
    const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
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
    const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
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
    const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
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
    const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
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
    const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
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
    const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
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
    const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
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
    it('should return empty array for empty updates', () => {
      const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      
      const emptyUpdates = {};
      let results: ItemsPatchChunk[] = [];
      
      service.patchItems(emptyUpdates).subscribe(chunks => {
        results = chunks;
      });
      
      // No HTTP requests should be made
      httpTestingController.expectNone(`${config.costLibraryURI}/items`);
      
      expect(results).toEqual([]);
    });
    
    it('should handle single chunk updates successfully', () => {
      const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      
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
      const apiUri = `${config.costLibraryURI}/items`;
      const req = httpTestingController.expectOne(apiUri);
      expect(req.request.method).toEqual('PATCH');
      
      // Simulate successful response
      req.flush({});
      
      // Verify results
      expect(results.length).toBe(1);
      expect(results[0].chunkIndex).toBe(0);
      expect(results[0].chunkSize).toBe(2); // Two items in the batch
      expect(results[0].patches).toEqual(updates);
      expect(results[0].errorMessage).toBeNull();
    });
    
    it('should split updates into multiple chunks when exceeding maxBatchSize', () => {
      const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      
      // Create 250 items to exceed the maxBatchSize of 200
      const updates: { [itemId: string]: JsonPatch } = {};
      for (let i = 0; i < 250; i++) {
        const itemId = `item-${i}`;
        updates[itemId] = createPatchWithReplaceOp('name', `Item ${i}`);
      }
      
      let results: ItemsPatchChunk[] = [];
      
      service.patchItems(updates).subscribe(chunks => {
        results = chunks;
      });
      
      const apiUri = `${config.costLibraryURI}/items`;
      
      // Should have two PATCH requests
      const requests = httpTestingController.match(req => 
        req.url === apiUri && req.method === 'PATCH'
      );
      
      expect(requests.length).toBe(2);
      
      // Simulate successful responses
      requests.forEach(req => req.flush({}));
      
      // Verify results
      expect(results.length).toBe(2);
      
      // First batch should have 200 items
      expect(results[0].chunkIndex).toBe(0);
      expect(results[0].chunkSize).toBe(200);
      expect(Object.keys(results[0].patches).length).toBe(200);
      expect(results[0].errorMessage).toBeNull();
      
      // Second batch should have 50 items
      expect(results[1].chunkIndex).toBe(1);
      expect(results[1].chunkSize).toBe(50);
      expect(Object.keys(results[1].patches).length).toBe(50);
      expect(results[1].errorMessage).toBeNull();
    });
    
    it('should handle errors in a batch and continue processing other batches', () => {
      const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      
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
      
      const apiUri = `${config.costLibraryURI}/items`;
      
      // Should have two PATCH requests
      const requests = httpTestingController.match(req => 
        req.url === apiUri && req.method === 'PATCH'
      );
      
      expect(requests.length).toBe(2);
      
      requests[0].flush(
        { message: 'Validation failed' },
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
      expect(results[0].errorMessage).toContain('Bad Request');
      
      // Second batch should be successful
      expect(results[1].chunkIndex).toBe(1);
      expect(results[1].errorMessage).toBeNull();
    });
    
    it('should correctly identify items in failed batches', () => {
      const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      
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
      const apiUri = `${config.costLibraryURI}/items`;
      const req = httpTestingController.expectOne(apiUri);
      expect(req.request.method).toEqual('PATCH');
      
      req.flush(
        { message: 'Validation failed' },
        { 
          status: 400, 
          statusText: 'Bad Request'
        }
      );
      
      // Verify failed items are identified
      expect(results.length).toBe(1);
      expect(results[0].errorMessage).not.toBeNull();
      expect(Object.keys(results[0].patches)).toEqual(['item-1', 'item-2']);
      
      // The original patches should be preserved in the result
      expect(results[0].patches).toEqual(updates);
    });
    
    it('should handle network errors correctly', () => {
      const service: CostLibraryItemService = TestBed.inject(CostLibraryItemService);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
      
      const patches1 = createPatchWithReplaceOp('name', 'New Name 1');
      
      const updates = {
        'item-1': patches1
      };
      
      let results: ItemsPatchChunk[] = [];
      
      service.patchItems(updates).subscribe(chunks => {
        results = chunks;
      });
      
      // Should have one PATCH request
      const apiUri = `${config.costLibraryURI}/items`;
      const req = httpTestingController.expectOne(apiUri);
            
      req.flush(
        { message: 'Network Error' },
        { 
          status: 0, 
          statusText: 'Failed to connect to server'
        }
      );
      
      // Verify error handling
      expect(results.length).toBe(1);
      expect(results[0].errorMessage).not.toBeNull();
      expect(results[0].errorMessage).toContain('Failed to connect to server');
      expect(results[0].patches).toEqual(updates);
    });
  });
});

export class CostLibraryItemServiceStub extends CrudServiceStub {
  static provide() { return { provide: CostLibraryItemService, useFactory: () => new CostLibraryItemServiceStub() } }

  duplicateImage(items: DuplicateImage) { return of({ items: undefined }) }
  patchItems(updates: { [itemId: string]: JsonPatch }) { return of([]) }
}
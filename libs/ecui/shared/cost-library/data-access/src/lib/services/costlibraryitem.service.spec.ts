import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { CostLibraryItemService } from './costlibraryitem.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { MockCostLibraryItemService } from './mock.costlibrary.service';
import { CostLibraryConfig } from '../../../../../../twineui/cost-library/data-access/src/lib/config/cost-library.config';
import { JsonPatch } from '@hcworkspace/ecui/twine-persist';
import { CrudServiceStub } from 'libs/ecui/twine-persist/src/lib/CrudService.spec';
import { DuplicateImage } from '@hcworkspace/ecui/cost-library/data-access';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };

describe(CostLibraryItemService.name, () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: CostLibraryConfig, useFactory: () => config }]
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

  it('To cover Mock cost library service', () => {
    const mockCostLibrary = new MockCostLibraryItemService();
    expect(mockCostLibrary).toBeDefined();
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
});

export class CostLibraryItemServiceStub extends CrudServiceStub {
  static provide() { return { provide: CostLibraryItemService, useFactory: () => new CostLibraryItemServiceStub() } }

  duplicateImage(items: DuplicateImage) { return of({ items: undefined }) }
  // TODO: Finish
}
import { TestBed } from '@angular/core/testing';

import { CostLibraryAssemblyService } from './costlibraryassembly.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '../../../../../../twineui/cost-library/data-access/src/lib/config/cost-library.config';
import { CrudServiceStub } from 'libs/ecui/twine-persist/src/lib/CrudService.spec';
import { of } from 'rxjs';

const config: CostLibraryConfig = <any>{costLibraryURI : 'https://dev-costlibraryTest'};
describe(CostLibraryAssemblyService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [{ provide: CostLibraryConfig, useFactory: () => config }]
  }));

  it('should be created', () => {
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    expect(service).toBeTruthy();
  });

  it('should check checkWbsIsInUse', () => {
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/assemblies/CheckWbsIsInUse`;

    const results = [];
    const data = <any>['1', '2'];
    service.checkWbsIsInUse(data).subscribe(result => {
      results.push(result);
    })

    const testRequest = httpTestingController.expectOne(costLibraryURI, data);
    testRequest.flush({ inUse: false });

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
    expect(results[0].isUse).toBeFalsy();

    expect(testRequest.request.method).toEqual('POST');
    expect(testRequest.request.url).toEqual(costLibraryURI);
  });

  it('deleteImage', () => {
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/assemblies/DeleteImage`;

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

  it('uploadImage', () => {
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/assemblies/UploadImage`;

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
    const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const costLibraryURI = `${config.costLibraryURI}/assemblies/DownloadImage/125`;

    const results = [];
    service.downloadImage("125").subscribe(result => {
      results.push(result);
    });

    const testRequest = httpTestingController.expectOne(costLibraryURI);
    testRequest.flush([]);

    expect(results).toBeDefined();
    expect(results.length).toBe(1);
  });
});

export class CostLibraryAssemblyServiceStub extends CrudServiceStub {
  static provide() { return { provide: CostLibraryAssemblyService, useFactory: () => new CostLibraryAssemblyServiceStub() } }

  getAssemblies() { return of([]) }
  // TODO: Finish
}
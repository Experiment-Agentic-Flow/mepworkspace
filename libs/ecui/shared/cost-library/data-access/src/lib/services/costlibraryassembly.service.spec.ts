import { TestBed } from '@angular/core/testing';

import { CostLibraryAssemblyService } from './costlibraryassembly.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

const config: CostLibraryConfig = <any>{costLibraryURI : 'https://dev-costlibraryTest'};

describe(CostLibraryAssemblyService.name, () => {
  beforeEach(() => TestBed.configureTestingModule({
    imports: [HttpClientTestingModule],
    providers: [{ provide: CostLibraryConfig, useFactory: () => config }]
  }));

  describe('component creation', () => {
    it('should be created', () => { // COVERAGE_ONLY
      const service: CostLibraryAssemblyService = TestBed.inject(CostLibraryAssemblyService);
      expect(service).toBeTruthy();
    });
  });

  describe('checkWbsIsInUse', () => {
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
  });

  describe('deleteImage', () => {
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
  });

  describe('uploadImage', () => {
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
  });

  describe('downloadImage', () => {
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
});

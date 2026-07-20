import { TestBed } from '@angular/core/testing';

import { CostLibraryAssemblyService } from './costlibraryassembly.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';

const config: CostLibraryConfig = <any>{ costLibraryURI: 'https://dev-costlibraryTest' };

describe(CostLibraryAssemblyService.name, () => {
  let service: CostLibraryAssemblyService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    jest.resetAllMocks();
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [{ provide: CostLibraryConfig, useFactory: () => config }],
    });
    service = TestBed.inject(CostLibraryAssemblyService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  describe('component creation', () => {
    it('should be created', () => {
      // COVERAGE_ONLY
      expect(service).toBeTruthy();
    });
  });

  describe('checkWbsIsInUse', () => {
    it('should return inUse status when posting wbs ids', () => {
      const expectedUrl = `${config.costLibraryURI}/assemblies/CheckWbsIsInUse`;
      const wbsIds = <any>['1', '2'];
      const mockResponse = { inUse: false };
      const results = [];

      service.checkWbsIsInUse(wbsIds).subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(mockResponse);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(mockResponse);
      expect((results[0] as any).inUse).toBeFalsy();
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.body).toEqual(wbsIds);
    });
  });

  describe('deleteImage', () => {
    it('should post form data when deleting an image', () => {
      const expectedUrl = `${config.costLibraryURI}/assemblies/DeleteImage`;
      const formData = new FormData();
      const mockResponse = { result: true };
      const results = [];

      service.deleteImage(formData).subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(mockResponse);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(mockResponse);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.body).toBe(formData);
    });
  });

  describe('uploadImage', () => {
    it('should post form data and return image url when uploading an image', () => {
      const expectedUrl = `${config.costLibraryURI}/assemblies/UploadImage`;
      const formData = new FormData();
      const mockResponse = 'uploaded-image-url';
      const results = [];

      service.uploadImage(formData).subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(mockResponse);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(mockResponse);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.body).toBe(formData);
    });
  });

  describe('downloadImage', () => {
    it('should make GET request and return image data when downloading by image id', () => {
      const imgId = '125';
      const expectedUrl = `${config.costLibraryURI}/assemblies/DownloadImage/${imgId}`;
      const mockResponse = [1, 2, 3];
      const results = [];

      service.downloadImage(imgId).subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(mockResponse);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(mockResponse);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });
});

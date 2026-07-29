import { TestBed } from '@angular/core/testing';

import { CostLibraryAssemblyService } from './costlibraryassembly.service';
import { HttpTestingController, HttpClientTestingModule } from '@angular/common/http/testing';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';
import { AssemblyDto } from '../models/assembly';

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

  describe('getAssemblies', () => {
    it('should GET all assemblies and return the list when called', () => {
      const expectedUrl = `${config.costLibraryURI}/assemblies/`;
      const mockResponse = [{ id: '1' }, { id: '2' }] as AssemblyDto[];
      const results = [];

      service.getAssemblies().subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(mockResponse);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(mockResponse);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });

  describe('getById', () => {
    it('should GET a single assembly by id when id is provided', () => {
      const id = 'abc-123';
      const expectedUrl = `${config.costLibraryURI}/assemblies/${id}`;
      const mockResponse = { id } as AssemblyDto;
      const results = [];

      service.getById<AssemblyDto>(id).subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(mockResponse);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(mockResponse);
      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.url).toEqual(expectedUrl);
    });
  });

  describe('add', () => {
    it('should POST the assembly and return the saved record when called', () => {
      const expectedUrl = `${config.costLibraryURI}/assemblies/`;
      const toAdd = { id: '1' } as AssemblyDto;
      const results = [];

      service.add(toAdd).subscribe((result) => results.push(result));

      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(toAdd);

      expect(results.length).toBe(1);
      expect(results[0]).toEqual(toAdd);
      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.body).toEqual(toAdd);
    });
  });

  describe('update', () => {
    it('should PATCH the assembly with the provided patch when called', () => {
      const id = '1';
      const expectedUrl = `${config.costLibraryURI}/assemblies/${id}`;
      const patch = new JsonPatch();
      patch.replace('name', 'renamed');

      service.update<AssemblyDto>(id, patch).subscribe();

      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush({ id });

      expect(testRequest.request.method).toEqual('PATCH');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(testRequest.request.body).toEqual(patch.items);
    });
  });

  describe('delete', () => {
    it('should send a DELETE request and return the result when called', () => {
      const id = '1';
      const expectedUrl = `${config.costLibraryURI}/assemblies/${id}`;
      let deleteResult: boolean;

      service.delete(id).subscribe((result) => (deleteResult = result));

      const testRequest = httpTestingController.expectOne(expectedUrl);
      testRequest.flush(true);

      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.url).toEqual(expectedUrl);
      expect(deleteResult).toBe(true);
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

  describe('headers', () => {
    it('should use the stored languageId as the Accept-Language header when present', () => {
      localStorage.setItem('languageId', 'fr-CA');

      service.getAssemblies().subscribe();

      const testRequest = httpTestingController.expectOne(`${config.costLibraryURI}/assemblies/`);
      testRequest.flush([]);

      expect(testRequest.request.headers.get('Accept-Language')).toEqual('fr-CA');
      localStorage.removeItem('languageId');
    });
  });
});

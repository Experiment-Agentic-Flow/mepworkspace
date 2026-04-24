import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileMapping } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

import { MapingsService } from './mapings.service';

describe('MapingsService', () => {
  let service: MapingsService;
  let httpController: HttpTestingController;

  const baseUri = 'https://api.example.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(MapingsService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getFileMapping()', () => {
    it('should GET /Mappings with fileId as a query parameter and return the response', () => {
      const fileId = 'file-123';
      const mockResponse: FileMapping = { fileId: fileId, mappings: [] };
      let result: FileMapping | undefined;

      service.getFileMapping(fileId).subscribe((res) => (result = res));

      const req = httpController.expectOne(`${baseUri}/Mappings?fileId=${fileId}`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('fileId')).toBe(fileId);
      req.flush(mockResponse);

      expect(result).toEqual(mockResponse);
    });

    it('should propagate HTTP errors to the subscriber', () => {
      const fileId = 'file-404';
      let error: any;

      service.getFileMapping(fileId).subscribe({ error: (e) => (error = e) });

      const req = httpController.expectOne(`${baseUri}/Mappings?fileId=${fileId}`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });

      expect(error.status).toBe(404);
    });
  });

  describe('saveMapping()', () => {
    it('should PUT to /Mappings with the file mapping and return the saved mapping', () => {
      const fileMapping: FileMapping = { fileId: 'file-123', mappings: [] };
      let result: FileMapping | undefined;

      service.saveMapping(fileMapping).subscribe((res) => (result = res));

      const req = httpController.expectOne(`${baseUri}/Mappings`);
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(fileMapping);
      req.flush(fileMapping);

      expect(result).toEqual(fileMapping);
    });

    it('should propagate HTTP errors to the subscriber', () => {
      const fileMapping: FileMapping = { fileId: 'file-error', mappings: [] };
      let error: any;

      service.saveMapping(fileMapping).subscribe({ error: (e) => (error = e) });

      const req = httpController.expectOne(`${baseUri}/Mappings`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(error.status).toBe(500);
    });
  });

  describe('confirmSaveMapping()', () => {
    it('should POST to /Mappings/Confirm with the fileId body and return the response', () => {
      const fileId = 'file-123';
      let result: any;

      service.confirmSaveMapping(fileId).subscribe((res) => (result = res));

      const req = httpController.expectOne(`${baseUri}/Mappings/Confirm`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ fileId });
      req.flush({ success: true });

      expect(result).toEqual({ success: true });
    });

    it('should propagate HTTP errors to the subscriber', () => {
      let error: any;

      service.confirmSaveMapping('file-error').subscribe({ error: (e) => (error = e) });

      const req = httpController.expectOne(`${baseUri}/Mappings/Confirm`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      expect(error.status).toBe(500);
    });
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileMappingResponse } from '@hcworkspace/building-materials/file-processing/model';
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
      const mockResponse: FileMappingResponse = { fieldId: fileId, mappings: [] };
      let result: FileMappingResponse | undefined;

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
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  FileJob,
  FileMetadata,
  FileUploadResponse,
  ManufacturerResponse,
} from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

import { FileUploadService } from './file-upload.service';

describe('FileUploadService', () => {
  let service: FileUploadService;
  let httpController: HttpTestingController;

  const baseUri = 'https://api.example.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(FileUploadService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('fileUpload', () => {
    it('should POST formData to /Files and return the response', () => {
      const formData = new FormData();
      formData.append('Attachment', new File([''], 'test.xlsx'));
      const mockResponse: FileUploadResponse = { fileId: 'abc-123', status: 'Uploading' };
      let result: FileUploadResponse | undefined;

      service.fileUpload(formData).subscribe((res) => (result = res));

      const req = httpController.expectOne(`${baseUri}/Files`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toBe(formData);
      req.flush(mockResponse);

      expect(result).toEqual(mockResponse);
    });
  });

  describe('fileDelete', () => {
    it('should DELETE to /Files/{id}', () => {
      const id = 'abc-123';
      let emitted = false;

      service.fileDelete(id).subscribe(() => (emitted = true));

      const req = httpController.expectOne(`${baseUri}/Files/${id}`);
      expect(req.request.method).toBe('DELETE');
      req.flush(null);

      expect(emitted).toBeTruthy();
    });
  });

  describe('getManufacturers', () => {
    const mockResponse: ManufacturerResponse = {
      items: [{ id: '1', name: 'Acme' }],
      itemCount: 1,
      pageNumber: 1,
      pageSize: 100,
      totalItems: 1,
      totalPages: 1,
    };

    it('should GET from /Manufacturers with the provided searchText', () => {
      let result: ManufacturerResponse | undefined;

      service.getManufacturers('acme').subscribe((res) => (result = res));

      const req = httpController.expectOne((r) => r.url === `${baseUri}/Manufacturers`);
      expect(req.request.method).toBe('GET');
      expect(req.request.params.get('searchText')).toBe('acme');
      expect(req.request.params.get('pageNumber')).toBe('1');
      expect(req.request.params.get('pageSize')).toBe('100');
      req.flush(mockResponse);

      expect(result).toEqual(mockResponse);
    });

    it('should use empty string as default searchText', () => {
      service.getManufacturers().subscribe();

      const req = httpController.expectOne((r) => r.url === `${baseUri}/Manufacturers`);
      expect(req.request.params.get('searchText')).toBe('');
      req.flush(mockResponse);
    });
  });

  describe('saveFileMetadata', () => {
    it('should PATCH metadata to /Files/{fileId} and return FileJob', () => {
      const fileId = 'file-123';
      const metadata: FileMetadata = {
        manufacturerId: '1',
        priceEffectiveAt: '2026-01-01',
        countries: ['US'],
        currency: 'USD',
      };
      const mockJob = { fileId } as FileJob;
      let result: FileJob | undefined;

      service.saveFileMetadata(fileId, metadata).subscribe((res) => (result = res));

      const req = httpController.expectOne(`${baseUri}/Files/${fileId}`);
      expect(req.request.method).toBe('PATCH');
      expect(req.request.body).toEqual(metadata);
      req.flush(mockJob);

      expect(result).toEqual(mockJob);
    });
  });
});

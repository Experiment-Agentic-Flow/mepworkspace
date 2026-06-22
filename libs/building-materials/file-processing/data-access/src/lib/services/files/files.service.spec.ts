import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileJob, FileMetadata, FileUploadResponse } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

import { FilesService } from './files.service';

describe('FilesService', () => {
  let service: FilesService;
  let httpController: HttpTestingController;

  const baseUri = 'https://api.example.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(FilesService);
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

  describe('getFiles', () => {
    it('should GET from /Files and return FileJob array', () => {
      const mockFiles: FileJob[] = [{ fileId: 'abc-123' } as FileJob];
      let result: FileJob[] | undefined;

      service.getFiles().subscribe((res) => (result = res));

      const req = httpController.expectOne(`${baseUri}/Files`);
      expect(req.request.method).toBe('GET');
      req.flush(mockFiles);

      expect(result).toEqual(mockFiles);
    });
  });

  describe('getFile', () => {
    it('should GET from /Files/{fileId} and return a FileJob', () => {
      const fileId = 'abc-123';
      const mockFile: FileJob = { fileId } as FileJob;
      let result: FileJob | undefined;

      service.getFile(fileId).subscribe((res) => (result = res));

      const req = httpController.expectOne(`${baseUri}/Files/${fileId}`);
      expect(req.request.method).toBe('GET');
      req.flush(mockFile);

      expect(result).toEqual(mockFile);
    });
  });

  describe('downloadRawFile', () => {
    it('should GET from /Files/{fileId}/Raw with responseType blob and observe response', () => {
      const fileId = 'abc-123';

      service.downloadRawFile(fileId).subscribe();

      const req = httpController.expectOne(`${baseUri}/Files/${fileId}/Raw`);
      expect(req.request.method).toBe('GET');
      expect(req.request.responseType).toBe('blob');
      req.flush(new Blob(['file content'], { type: 'application/octet-stream' }));
    });
  });
});

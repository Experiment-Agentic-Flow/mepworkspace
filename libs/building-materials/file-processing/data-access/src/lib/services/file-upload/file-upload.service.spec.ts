import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FileUploadResponse } from '@hcworkspace/building-materials/file-processing/model';

import { FileUploadService } from './file-upload.service';

describe('FileUploadService', () => {
  let service: FileUploadService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FileUploadService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('fileUpload', () => {
    it('should return mock response with delay when mockResponse is true', fakeAsync(() => {
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const expected: FileUploadResponse = { id: '1', status: 'Uploading' };
      let result: FileUploadResponse | undefined;

      service.fileUpload(file, true).subscribe((res) => (result = res));

      expect(result).toBeUndefined();

      tick(2000);

      expect(result).toEqual(expected);
    }));

    it('should return mock response by default (mockResponse defaults to true)', fakeAsync(() => {
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      let result: FileUploadResponse | undefined;

      service.fileUpload(file).subscribe((res) => (result = res));

      tick(2000);

      expect(result).toEqual({ id: '1', status: 'Uploading' });
    }));

    it('should POST to the correct endpoint when mockResponse is false', () => {
      const file = new File(['content'], 'test.csv', { type: 'text/csv' });
      const mockHttpResponse: FileUploadResponse = { id: '42', status: 'Uploaded' };
      let result: FileUploadResponse | undefined;

      service.fileUpload(file, false).subscribe((res) => (result = res));

      const req = httpController.expectOne('url/fileUploads');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toBe(file);

      req.flush(mockHttpResponse);

      expect(result).toEqual(mockHttpResponse);
    });
  });

  describe('fileDelete', () => {
    it('should return void with delay when mockResponse is true', fakeAsync(() => {
      let emitted = false;

      service.fileDelete('1', true).subscribe(() => (emitted = true));

      expect(emitted).toBeFalsy();

      tick(2000);

      expect(emitted).toBeTruthy();
    }));

    it('should return void by default (mockResponse defaults to true)', fakeAsync(() => {
      let emitted = false;

      service.fileDelete('1').subscribe(() => (emitted = true));

      tick(2000);

      expect(emitted).toBeTruthy();
    }));

    it('should DELETE to the correct endpoint when mockResponse is false', () => {
      const id = 'abc-123';
      let emitted = false;

      service.fileDelete(id, false).subscribe(() => (emitted = true));

      const req = httpController.expectOne(`url/fileUploads/${id}`);
      expect(req.request.method).toBe('DELETE');

      req.flush(null);

      expect(emitted).toBeTruthy();
    });
  });
});

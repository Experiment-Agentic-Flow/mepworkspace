import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FileJob } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

import { FileProcessingJobService } from './file-processing-job.service';

describe('FileProcessingJobService', () => {
  let service: FileProcessingJobService;
  let httpController: HttpTestingController;

  const baseUri = 'https://api.example.com';

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), { provide: CONTENT_BASE_URI, useValue: baseUri }],
    });
    service = TestBed.inject(FileProcessingJobService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpController.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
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
});

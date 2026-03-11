import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { FileProcessingJob } from '@hcworkspace/building-materials/file-processing/model';

import { FileProcessingJobService } from './file-processing-job.service';

describe('FileProcessingJobService', () => {
  let service: FileProcessingJobService;
  let httpController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(FileProcessingJobService);
    httpController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getFiles', () => {
    it('should return 6 mock jobs after 1000ms delay when mockResponse is true', fakeAsync(() => {
      let result: FileProcessingJob[] | undefined;

      service.getFiles(true).subscribe((res) => (result = res));

      expect(result).toBeUndefined();
      tick(1000);

      expect(result).toBeDefined();
      expect(result!.length).toBe(6);
    }));

    it('should return mock jobs by default (mockResponse defaults to true)', fakeAsync(() => {
      let result: FileProcessingJob[] | undefined;

      service.getFiles().subscribe((res) => (result = res));
      tick(1000);

      expect(result).toBeDefined();
      expect(result!.length).toBe(6);
    }));

    it('should GET from the correct endpoint when mockResponse is false', () => {
      const mockJobs: FileProcessingJob[] = [];
      let result: FileProcessingJob[] | undefined;

      service.getFiles(false).subscribe((res) => (result = res));

      const req = httpController.expectOne('url/fileProcessingJobs');

      expect(req.request.method).toBe('GET');
      req.flush(mockJobs);
      expect(result).toEqual(mockJobs);
    });
  });
});

import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UploadsService } from './uploads.service';
import { MockModule } from 'ng-mocks';
import { CONTENT_BASE_URI } from '@hcworkspace/quick-adds-assistant/uploads/tokens';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { QuickAddsAssistantUploadsDataAccessModule } from '../../quick-adds-assistant-uploads-data-access.module';

describe('HomePageService', () => {
  let uploadsService: UploadsService;
  let httpTestingController: HttpTestingController;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  const setupTestBed = (env: string) => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(QuickAddsAssistantUploadsDataAccessModule)],
      providers: [
        UploadsService,
        { provide: CONTENT_BASE_URI, useValue: baseUri },
        { provide: ENVIRONMENT_TYPE, useValue: env },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    uploadsService = TestBed.inject(UploadsService);
  };

  it('should be created', () => {
    setupTestBed('dev');
    const uploadsService: UploadsService = TestBed.inject(UploadsService);
    expect(uploadsService).toBeTruthy();
  });

  describe('getUploads', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get uploads successfully', () => {
      const mockItems = { results: [], totalCount: 0 };

      uploadsService.getUploads(10, 1).subscribe((data) => {
        expect(data).toEqual(mockItems);
      });

      const req = httpTestingController.expectOne(`${baseUri}/fileUploads?pageSize=10&pageNumber=1`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockItems);
    });

    it('should handle errors when getting items', () => {
      uploadsService.getUploads(10, 1).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/fileUploads?pageSize=10&pageNumber=1`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('uploadCSVFile', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should upload csv file', () => {
      const fileName = 'test.csv';

      uploadsService.uploadCSVFile(fileName).subscribe((data) => {
        expect(data).toEqual(fileName);
      });

      const req = httpTestingController.expectOne(`${baseUri}/fileUploads`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ fileName });
      req.flush(fileName);
    });

    it('should handle errors when getting items', () => {
      const fileName = 'test.csv';
      uploadsService.uploadCSVFile(fileName).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/fileUploads`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });
});

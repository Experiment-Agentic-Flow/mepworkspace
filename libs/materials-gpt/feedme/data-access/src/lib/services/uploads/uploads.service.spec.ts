import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UploadsService } from './uploads.service';
import { MockModule } from 'ng-mocks';
import { CONTENT_BASE_URI } from '@hcworkspace/materials-gpt/shared/tokens';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { MaterialsGptFeedmeDataAccessModule } from '../../materials-gpt-feedme-data-access.module';

describe('UploadsService', () => {
  let uploadsService: UploadsService;
  let httpTestingController: HttpTestingController;
  // const baseUri = 'https://cloud.dev.api.trimblecloud.com';
  const baseUri = 'https://dev-materials.mepdevelopment.net/purchasing-assistant/v1';

  const setupTestBed = (env: string) => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(MaterialsGptFeedmeDataAccessModule)],
      providers: [UploadsService, { provide: ENVIRONMENT_TYPE, useValue: env }],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    uploadsService = TestBed.inject(UploadsService);
  };

  it('should be created', () => {
    setupTestBed('dev');
    const uploadsService: UploadsService = TestBed.inject(UploadsService);
    expect(uploadsService).toBeTruthy();
  });

  describe('uploadFile', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should upload files', () => {
      const formData = new FormData();
      formData.append('file', new Blob(['test'], { type: 'text/csv' }), 'test.csv');
      const mockResponse = { uploadUrl: 'http://example.com/upload' };
      uploadsService.uploadFiles(formData).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body instanceof FormData).toBeTruthy();
      req.flush(mockResponse);
    });
  });

  describe('getFileUploads', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get file uploads', () => {
      const mockResponse = {
        items: [],
        itemCount: 0,
        totalPages: 0,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 10,
        loading: false,
      };
      uploadsService.getFileUploads(10, 1).subscribe((resp) => {
        expect(resp.body).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads?pageSize=10&pageNumber=1`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockResponse);
    });
  });

  describe('deleteFile', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });
    it('should delete file upload', () => {
      const fileUploadId = 1;
      uploadsService.deleteFile(fileUploadId).subscribe((data) => {
        expect(data).toBeUndefined();
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads/${fileUploadId}`);
      expect(req.request.method).toEqual('DELETE');
      req.flush(null);
    });
    it('should handle errors when deleting file upload', () => {
      const fileUploadId = 1;
      uploadsService.deleteFile(fileUploadId).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads/${fileUploadId}`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });
});

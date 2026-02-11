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
  const baseUri = 'https://cloud.stg.api.trimblecloud.com';
  const assistantPath = 'purchasing-assistant-dev';
  const fullBaseUri = `${baseUri}/materials/${assistantPath}/v1`;

  const setupTestBed = (env: string) => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(MaterialsGptFeedmeDataAccessModule)],
      providers: [
        UploadsService,
        { provide: CONTENT_BASE_URI, useValue: fullBaseUri },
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
      const req = httpTestingController.expectOne(`${fullBaseUri}/fileUploads`);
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
      uploadsService.getFileUploads(10, 1, 'dateUploaded', 'asc').subscribe((resp) => {
        expect(resp.body).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(
        `${fullBaseUri}/fileUploads?pageSize=10&pageNumber=1&sortBy=dateUploaded&sortDirection=asc`
      );
      expect(req.request.method).toEqual('GET');
      req.flush(mockResponse);
    });

    it('should get file uploads with searchText', () => {
      const mockResponse = {
        items: [],
        itemCount: 0,
        totalPages: 0,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 10,
        loading: false,
      };
      uploadsService.getFileUploads(10, 1, 'dateUploaded', 'asc', 'testsearch').subscribe((resp) => {
        expect(resp.body).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(
        `${fullBaseUri}/fileUploads?pageSize=10&pageNumber=1&sortBy=dateUploaded&sortDirection=asc&searchText=testsearch`
      );
      expect(req.request.method).toEqual('GET');
      req.flush(mockResponse);
    });

    it('should get file uploads with document type filter', () => {
      const mockResponse = {
        items: [],
        itemCount: 0,
        totalPages: 0,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 10,
        loading: false,
      };
      uploadsService.getFileUploads(10, 1, 'dateUploaded', 'asc', 'testsearch', 'documentTypes=PurchaseOrders').subscribe((resp) => {
        expect(resp.body).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(
        `${fullBaseUri}/fileUploads?pageSize=10&pageNumber=1&sortBy=dateUploaded&sortDirection=asc&searchText=testsearch&documentTypes=PurchaseOrders`
      );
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
      const req = httpTestingController.expectOne(`${fullBaseUri}/fileUploads/${fileUploadId}`);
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
      const req = httpTestingController.expectOne(`${fullBaseUri}/fileUploads/${fileUploadId}`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('getCatalogSuppliers', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get catalog suppliers', () => {
      const mockResponse = {
        items: [],
        itemCount: 0,
        totalPages: 0,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 10,
        loading: false,
      };
      uploadsService.getCatalogSuppliers(10, 1).subscribe((resp) => {
        expect(resp).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(`${fullBaseUri}/catalogSuppliers?pageSize=10&pageNumber=1`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockResponse);
    });
  });

  describe('getFileStream', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get file stream (array buffer response)', () => {
      const fileUploadId = 1;
      const mockArrayBuffer = new ArrayBuffer(8);
      uploadsService.getFileStream(fileUploadId).subscribe((resp) => {
        expect(resp).toBe(mockArrayBuffer);
      });
      const req = httpTestingController.expectOne(`${fullBaseUri}/fileUploads/${fileUploadId}/content`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockArrayBuffer);
    });
  });
});

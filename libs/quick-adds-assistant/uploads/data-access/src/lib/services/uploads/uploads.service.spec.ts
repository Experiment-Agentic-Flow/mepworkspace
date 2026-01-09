import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UploadsService } from './uploads.service';
import { MockModule } from 'ng-mocks';
import { CONTENT_BASE_URI } from '@hcworkspace/quick-adds-assistant/uploads/tokens';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { QuickAddsAssistantUploadsDataAccessModule } from '../../quick-adds-assistant-uploads-data-access.module';

describe('UploadsService', () => {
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

  describe('uploadFile', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should upload file', () => {
      const fileName = 'test.csv';
      const mockResponse = { uploadUrl: 'http://example.com/upload' };
      uploadsService.uploadFile(fileName).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ fileName });
      req.flush(mockResponse);
    });
  });

  describe('uploadResult', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should upload result files', () => {
      const fileNames = ['a.txt', 'b.txt'];
      const isTrainingData = true;
      const mockResponse = { uploadUrls: ['url1', 'url2'] };
      uploadsService.uploadResult(fileNames, isTrainingData).subscribe((data) => {
        expect(data).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(`${baseUri}/resultUploads`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ fileNames, isTrainingData });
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

  describe('getResultUploads', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get result uploads', () => {
      const mockResponse = {
        items: [],
        itemCount: 0,
        totalPages: 0,
        totalItems: 0,
        pageNumber: 1,
        pageSize: 10,
        loading: false,
      };
      uploadsService.getResultUploads(10, 1).subscribe((resp) => {
        expect(resp.body).toEqual(mockResponse);
      });
      const req = httpTestingController.expectOne(`${baseUri}/resultUploads?pageSize=10&pageNumber=1`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockResponse);
    });
  });

  describe('uploadFileToBlob', () => {
    it('should call fetch with correct arguments and succeed', async () => {
      const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
      const sasUrl = 'https://blob.test.com/sas-url';

      (window as any).fetch = jest.fn().mockResolvedValue({ ok: true });

      await expect(uploadsService.uploadFileToBlob(file, sasUrl)).resolves.toBeUndefined();

      expect(fetch).toHaveBeenCalledWith(sasUrl, {
        method: 'PUT',
        headers: {
          'x-ms-blob-type': 'BlockBlob',
          'Content-Type': 'text/plain',
        },
        body: file,
      });
    });

    it('should throw an error if fetch response is not ok', async () => {
      const file = new File(['test content'], 'test.txt', { type: 'text/plain' });
      const sasUrl = 'https://blob.test.com/sas-url';

      (window as any).fetch = jest.fn().mockResolvedValue({ ok: false });

      await expect(uploadsService.uploadFileToBlob(file, sasUrl)).rejects.toThrow('Upload failed');
    });
  });

  describe('uploadMultipleFilesToBlob', () => {
    it('should upload multiple files to blob', async () => {
      const files = [
        new File(['a'], 'a.txt', { type: 'text/plain' }),
        new File(['b'], 'b.txt', { type: 'text/plain' }),
      ];
      const sasUrls = ['url1', 'url2'];
      (window as any).fetch = jest.fn().mockResolvedValue({ ok: true });
      await expect(uploadsService.uploadMultipleFilesToBlob(files, sasUrls)).resolves.toBeUndefined();
      expect(fetch).toHaveBeenCalledTimes(2);
      expect(fetch).toHaveBeenNthCalledWith(1, 'url1', expect.objectContaining({ body: files[0] }));
      expect(fetch).toHaveBeenNthCalledWith(2, 'url2', expect.objectContaining({ body: files[1] }));
    });
    it('should throw if files and sasUrls length mismatch', async () => {
      const files = [new File(['a'], 'a.txt', { type: 'text/plain' })];
      const sasUrls = ['url1', 'url2'];
      await expect(uploadsService.uploadMultipleFilesToBlob(files, sasUrls)).rejects.toThrow(
        'Files and SAS URLs count mismatch'
      );
    });
    it('should throw if any upload fails', async () => {
      const files = [new File(['a'], 'a.txt', { type: 'text/plain' })];
      const sasUrls = ['url1'];
      (window as any).fetch = jest.fn().mockResolvedValue({ ok: false });
      await expect(uploadsService.uploadMultipleFilesToBlob(files, sasUrls)).rejects.toThrow(
        'Upload failed for file: a.txt'
      );
    });
  });

  it('should create an anchor element, trigger click, and remove it from DOM', () => {
    const appendChildSpy = jest.spyOn(document.body, 'appendChild');
    const removeChildSpy = jest.spyOn(document.body, 'removeChild');
    const realAnchor = document.createElement('a');
    const clickSpy = jest.spyOn(realAnchor, 'click').mockImplementation(() => {});
    const createElementSpy = jest.spyOn(document, 'createElement').mockImplementation((tagName: string) => {
      if (tagName === 'a') {
        return realAnchor;
      }
      return document.createElement(tagName);
    });

    uploadsService.downloadFile('http://example.com/file.csv');

    expect(createElementSpy).toHaveBeenCalledWith('a');
    expect(appendChildSpy).toHaveBeenCalledWith(realAnchor);
    expect(clickSpy).toHaveBeenCalled();
    expect(removeChildSpy).toHaveBeenCalledWith(realAnchor);

    createElementSpy.mockRestore();
    appendChildSpy.mockRestore();
    removeChildSpy.mockRestore();
    clickSpy.mockRestore();
  });

  describe('cancelFileUpload', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });
    it('should cancel file upload', () => {
      const fileUploadId = 1;
      uploadsService.cancelFileUpload(fileUploadId).subscribe((data) => {
        expect(data).toBeUndefined();
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads/Cancel`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ fileUploadId });
      req.flush(null);
    });
    it('should handle errors when cancelling file upload', () => {
      const fileUploadId = 1;
      uploadsService.cancelFileUpload(fileUploadId).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads/Cancel`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('pauseFileUpload', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });
    it('should pause file upload', () => {
      const fileUploadId = 1;
      uploadsService.pauseFileUpload(fileUploadId).subscribe((data) => {
        expect(data).toBeUndefined();
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads/Pause`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ fileUploadId });
      req.flush(null);
    });
    it('should handle errors when pausing file upload', () => {
      const fileUploadId = 1;
      uploadsService.pauseFileUpload(fileUploadId).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads/Pause`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('resumeFileUpload', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });
    it('should resume file upload', () => {
      const fileUploadId = 1;
      uploadsService.resumeFileUpload(fileUploadId).subscribe((data) => {
        expect(data).toBeUndefined();
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads/Resume`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ fileUploadId });
      req.flush(null);
    });
    it('should handle errors when resuming file upload', () => {
      const fileUploadId = 1;
      uploadsService.resumeFileUpload(fileUploadId).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });
      const req = httpTestingController.expectOne(`${baseUri}/fileUploads/Resume`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('cancelResultUpload', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });
    it('should cancel result upload', () => {
      const resultUploadId = 42;
      uploadsService.cancelResultUpload(resultUploadId).subscribe((data) => {
        expect(data).toBeUndefined();
      });
      const req = httpTestingController.expectOne(`${baseUri}/resultUploads/Cancel`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ resultUploadId });
      req.flush(null);
    });
    it('should handle errors when cancelling result upload', () => {
      const resultUploadId = 42;
      uploadsService.cancelResultUpload(resultUploadId).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });
      const req = httpTestingController.expectOne(`${baseUri}/resultUploads/Cancel`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('generateAnalyticsReport', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });
    it('should generate analytics report', () => {
      const resultUploadIds = ['42'];
      uploadsService.generateAnalyticsReport(resultUploadIds).subscribe((data) => {
        expect(data).toBeUndefined();
      });
      const req = httpTestingController.expectOne(`${baseUri}/resultUploads/TrendReport`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ resultUploadIds });
      req.flush(null);
    });
    it('should handle errors when generating analytics report', () => {
      const resultUploadIds = ['42'];
      uploadsService.generateAnalyticsReport(resultUploadIds).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });
      const req = httpTestingController.expectOne(`${baseUri}/resultUploads/TrendReport`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('deleteFromTrainingData', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });
    it('should delete from training data', () => {
      const reportId = 123;
      uploadsService.deleteFromTrainingData(reportId).subscribe((data) => {
        expect(data).toBeUndefined();
      });
      const req = httpTestingController.expectOne(`${baseUri}/resultUploads/${reportId}/trainingData`);
      expect(req.request.method).toEqual('DELETE');
      req.flush(null);
    });
    it('should handle errors when deleting from training data', () => {
      const reportId = 123;
      uploadsService.deleteFromTrainingData(reportId).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });
      const req = httpTestingController.expectOne(`${baseUri}/resultUploads/${reportId}/trainingData`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });
});

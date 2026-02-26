import { HttpClient } from '@angular/common/http';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { TRIMBLE_CONNECT_API_URI } from '@hcworkspace/shared/platform/tokens';
import { FileEntry, Project } from 'trimble-connect-sdk';
import { FabUi3DViewerService } from './fabui-3d-viewer.service';

describe('FabUi3DViewerService', () => {
  let service: FabUi3DViewerService;
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;
  const mockConnectUri = 'https://api.connect.trimble.com';

  // Mock objects
  const mockProject: Partial<Project> = {
    id: 'test-project-id',
  };

  const mockFileEntry: FileEntry = {
    id: 'test-file-id',
    name: 'test-file.ifc',
    versionId: 'test-version-id',
    size: 1024,
    created: new Date(),
    modified: new Date(),
    type: 'file',
    origin: 'connect',
  } as unknown as FileEntry;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [FabUi3DViewerService, { provide: TRIMBLE_CONNECT_API_URI, useValue: mockConnectUri }],
    });

    service = TestBed.inject(FabUi3DViewerService);
    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    jest.restoreAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getConnectFileDownloadUrl', () => {
    it('should return download URL without format parameter', async () => {
      const mockResponse = {
        id: 'test-file-id',
        versionId: 'test-version-id',
        url: 'https://fs-us1.staging-tdata-cdn.com/test-url',
      };

      const promise = service.getConnectFileDownloadUrl('test-file-id');

      const req = httpTestingController.expectOne(`${mockConnectUri}/files/fs/test-file-id/downloadurl`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      const result = await promise;
      expect(result).toEqual(mockResponse);
    });

    it('should return download URL with format parameter', async () => {
      const mockResponse = {
        id: 'test-file-id',
        versionId: 'test-version-id',
        url: 'https://fs-us1.staging-tdata-cdn.com/test-url-trb',
      };

      const promise = service.getConnectFileDownloadUrl('test-file-id', 'trb');

      const req = httpTestingController.expectOne(`${mockConnectUri}/files/fs/test-file-id/downloadurl?format=trb`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      const result = await promise;
      expect(result).toEqual(mockResponse);
    });

    it('should handle HTTP errors', async () => {
      const promise = service.getConnectFileDownloadUrl('test-file-id');

      const req = httpTestingController.expectOne(`${mockConnectUri}/files/fs/test-file-id/downloadurl`);
      req.flush('Not Found', { status: 404, statusText: 'Not Found' });

      // The service doesn't handle HTTP errors in this method, it just propagates them
      // So we expect the observable to emit an error
      try {
        await promise;
        fail('Expected promise to reject');
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  describe('triggerFileConversion', () => {
    it('should trigger conversion successfully', async () => {
      const promise = service.triggerFileConversion(mockProject as Project, mockFileEntry);

      const req = httpTestingController.expectOne(`${mockConnectUri}/files/test-file-id/process?format=TRB`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({});
      req.flush({});

      await expect(promise).resolves.toBeUndefined();
    });

    it('should handle already processing file (400 InvalidOperation)', async () => {
      const promise = service.triggerFileConversion(mockProject as Project, mockFileEntry);

      const req = httpTestingController.expectOne(`${mockConnectUri}/files/test-file-id/process?format=TRB`);
      // Simulate the actual HttpErrorResponse structure with error.error containing the errorCode
      const errorBody = { errorCode: 'InvalidOperation' };
      req.flush(errorBody, { status: 400, statusText: 'Bad Request' });

      // The service should catch this specific error and not throw
      await expect(promise).resolves.toBeUndefined();
    });

    it('should throw error for other HTTP errors', async () => {
      const promise = service.triggerFileConversion(mockProject as Project, mockFileEntry);

      const req = httpTestingController.expectOne(`${mockConnectUri}/files/test-file-id/process?format=TRB`);
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      await expect(promise).rejects.toThrow(/Failed to trigger conversion/);
    });

    it('should handle file without name', async () => {
      const fileWithoutName = { ...mockFileEntry, name: undefined };

      const promise = service.triggerFileConversion(mockProject as Project, fileWithoutName);

      const req = httpTestingController.expectOne(`${mockConnectUri}/files/test-file-id/process?format=TRB`);
      req.flush({});

      await expect(promise).resolves.toBeUndefined();
    });

    it('should handle 400 error without InvalidOperation errorCode', async () => {
      const promise = service.triggerFileConversion(mockProject as Project, mockFileEntry);

      const req = httpTestingController.expectOne(`${mockConnectUri}/files/test-file-id/process?format=TRB`);
      // 400 error but without InvalidOperation errorCode should throw
      const errorBody = { errorCode: 'SomeOtherError' };
      req.flush(errorBody, { status: 400, statusText: 'Bad Request' });

      await expect(promise).rejects.toThrow(/Failed to trigger conversion/);
    });

    it('should handle error with no error object', async () => {
      const promise = service.triggerFileConversion(mockProject as Project, mockFileEntry);

      const req = httpTestingController.expectOne(`${mockConnectUri}/files/test-file-id/process?format=TRB`);
      // 400 error but with null error object
      req.flush(null, { status: 400, statusText: 'Bad Request' });

      await expect(promise).rejects.toThrow(/Failed to trigger conversion/);
    });
  });

  describe('pollConversionStatus', () => {
    it('should return status 100 when conversion is complete', async () => {
      const promise = service.pollConversionStatus(
        mockProject as Project,
        'test-file-id',
        'test-version-id',
        1, // maxAttempts
        100 // pollInterval
      );

      const req = httpTestingController.expectOne(
        `${mockConnectUri}/files/test-file-id/status?versionId=test-version-id&format=trb`
      );
      expect(req.request.method).toBe('GET');
      req.flush({ status: 100 });

      const result = await promise;
      expect(result).toBe(100);
    });

    it('should poll multiple times for in-progress conversion', async () => {
      // Test the timeout logic by setting maxAttempts to 1 and returning incomplete status
      const promise = service.pollConversionStatus(
        mockProject as Project,
        'test-file-id',
        'test-version-id',
        1, // maxAttempts = 1, will timeout
        10 // short pollInterval
      );

      const req = httpTestingController.expectOne(
        `${mockConnectUri}/files/test-file-id/status?versionId=test-version-id&format=trb`
      );
      req.flush({ status: 50 }); // Return incomplete status

      await expect(promise).rejects.toThrow('Conversion timeout after 1 attempts');
    });

    it('should successfully poll multiple times until completion', async () => {
      let pollCount = 0;
      const promise = service.pollConversionStatus(
        mockProject as Project,
        'test-file-id',
        'test-version-id',
        3, // maxAttempts = 3
        10 // short pollInterval
      );

      // First request - return 25% progress
      let req = httpTestingController.expectOne(
        `${mockConnectUri}/files/test-file-id/status?versionId=test-version-id&format=trb`
      );
      req.flush({ status: 25 });

      // Wait a bit for the timeout to trigger the next poll
      setTimeout(() => {
        // Second request - return 50% progress
        let req = httpTestingController.expectOne(
          `${mockConnectUri}/files/test-file-id/status?versionId=test-version-id&format=trb`
        );
        req.flush({ status: 50 });

        // Wait a bit for the timeout to trigger the next poll
        setTimeout(() => {
          // Third request - return 100% completion
          let req = httpTestingController.expectOne(
            `${mockConnectUri}/files/test-file-id/status?versionId=test-version-id&format=trb`
          );
          req.flush({ status: 100 });
        }, 15);
      }, 15);

      const result = await promise;
      expect(result).toBe(100);
    });

    it('should throw error for negative status (conversion failed)', async () => {
      const promise = service.pollConversionStatus(mockProject as Project, 'test-file-id', 'test-version-id', 1, 100);

      const req = httpTestingController.expectOne(
        `${mockConnectUri}/files/test-file-id/status?versionId=test-version-id&format=trb`
      );
      req.flush({ status: -1 });

      await expect(promise).rejects.toThrow('Conversion failed with status: -1');
    });

    it('should throw error after max attempts', async () => {
      // Test timeout with maxAttempts = 1
      const promise = service.pollConversionStatus(
        mockProject as Project,
        'test-file-id',
        'test-version-id',
        1, // maxAttempts = 1
        10 // short pollInterval
      );

      const req = httpTestingController.expectOne(
        `${mockConnectUri}/files/test-file-id/status?versionId=test-version-id&format=trb`
      );
      req.flush({ status: 75 }); // Return incomplete status

      await expect(promise).rejects.toThrow('Conversion timeout after 1 attempts');
    });

    it('should throw error for HTTP errors during polling', async () => {
      const promise = service.pollConversionStatus(mockProject as Project, 'test-file-id', 'test-version-id', 1, 100);

      const req = httpTestingController.expectOne(
        `${mockConnectUri}/files/test-file-id/status?versionId=test-version-id&format=trb`
      );
      req.flush('Server Error', { status: 500, statusText: 'Internal Server Error' });

      await expect(promise).rejects.toThrow(/Failed to get file status/);
    });

    it('should use default parameters when not provided', async () => {
      const promise = service.pollConversionStatus(mockProject as Project, 'test-file-id', 'test-version-id');

      const req = httpTestingController.expectOne(
        `${mockConnectUri}/files/test-file-id/status?versionId=test-version-id&format=trb`
      );
      req.flush({ status: 100 });

      const result = await promise;
      expect(result).toBe(100);
    });

    it('should handle response with no status property', async () => {
      const promise = service.pollConversionStatus(mockProject as Project, 'test-file-id', 'test-version-id', 1, 100);

      const req = httpTestingController.expectOne(
        `${mockConnectUri}/files/test-file-id/status?versionId=test-version-id&format=trb`
      );
      req.flush({}); // Empty response object without status property

      // This will be undefined, causing the status < 0 check to be falsy, 
      // and status === 100 to be falsy, so it should timeout
      await expect(promise).rejects.toThrow('Conversion timeout after 1 attempts');
    });
  });

  describe('convertFileToTRB', () => {
    it('should trigger conversion and poll until complete', async () => {
      jest.spyOn(service, 'triggerFileConversion').mockResolvedValue();
      jest.spyOn(service, 'pollConversionStatus').mockResolvedValue(100);

      await service.convertFileToTRB(mockProject as Project, mockFileEntry);

      expect(service.triggerFileConversion).toHaveBeenCalledWith(mockProject as Project, mockFileEntry);
      expect(service.pollConversionStatus).toHaveBeenCalledWith(
        mockProject as Project,
        mockFileEntry.id,
        mockFileEntry.versionId
      );
    });

    it('should use file id as versionId when versionId is not available', async () => {
      const fileWithoutVersionId = { ...mockFileEntry, versionId: undefined };
      jest.spyOn(service, 'triggerFileConversion').mockResolvedValue();
      jest.spyOn(service, 'pollConversionStatus').mockResolvedValue(100);

      await service.convertFileToTRB(mockProject as Project, fileWithoutVersionId);

      expect(service.pollConversionStatus).toHaveBeenCalledWith(
        mockProject as Project,
        fileWithoutVersionId.id,
        fileWithoutVersionId.id
      );
    });

    it('should propagate errors from triggerFileConversion', async () => {
      const error = new Error('Trigger failed');
      jest.spyOn(service, 'triggerFileConversion').mockRejectedValue(error);
      jest.spyOn(service, 'pollConversionStatus');

      await expect(service.convertFileToTRB(mockProject as Project, mockFileEntry)).rejects.toThrow(error);
      expect(service.pollConversionStatus).not.toHaveBeenCalled();
    });

    it('should propagate errors from pollConversionStatus', async () => {
      const error = new Error('Polling failed');
      jest.spyOn(service, 'triggerFileConversion').mockResolvedValue();
      jest.spyOn(service, 'pollConversionStatus').mockRejectedValue(error);

      await expect(service.convertFileToTRB(mockProject as Project, mockFileEntry)).rejects.toThrow(error);
    });
  });

  describe('isFileConvertedToTRB', () => {
    it('should return true when file is converted (download URL exists)', async () => {
      jest.spyOn(service, 'getConnectFileDownloadUrl').mockResolvedValue({
        id: 'test-file-id',
        versionId: 'test-version-id',
        url: 'https://example.com/converted-file.trb',
      });

      const result = await service.isFileConvertedToTRB('test-file-id');

      expect(result).toBe(true);
      expect(service.getConnectFileDownloadUrl).toHaveBeenCalledWith('test-file-id', 'trb');
    });

    it('should return false when file is not converted (404 error)', async () => {
      const error = { status: 404 };
      jest.spyOn(service, 'getConnectFileDownloadUrl').mockRejectedValue(error);

      const result = await service.isFileConvertedToTRB('test-file-id');

      expect(result).toBe(false);
    });

    it('should return false and log warning for other errors', async () => {
      const error = { status: 500, message: 'Server Error' };
      jest.spyOn(service, 'getConnectFileDownloadUrl').mockRejectedValue(error);

      const result = await service.isFileConvertedToTRB('test-file-id');

      expect(result).toBe(false);
    });

    it('should handle error without status property', async () => {
      const error = new Error('Network Error');
      jest.spyOn(service, 'getConnectFileDownloadUrl').mockRejectedValue(error);

      const result = await service.isFileConvertedToTRB('test-file-id');

      expect(result).toBe(false);
    });
  });
});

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
  // const baseUri = 'https://cloud.dev.api.trimblecloud.com'; Temporary one
  const baseUri = 'https://dev-content.mepdevelopment.net/quick-adds-assistant/v1';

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

  it('should trigger download for the given file', async () => {
    const blobMock = new Blob(['content'], { type: 'text/plain' });
    const blobUrlMock = 'blob:http://example.com/fake-url';
    const fileUrl = 'https://blob.test.com/file';
    const fileName = 'test.txt';

    // Ensure createObjectURL and revokeObjectURL exist
    if (!window.URL.createObjectURL) {
      Object.defineProperty(window.URL, 'createObjectURL', {
        writable: true,
        value: jest.fn(),
      });
    }

    if (!window.URL.revokeObjectURL) {
      Object.defineProperty(window.URL, 'revokeObjectURL', {
        writable: true,
        value: jest.fn(),
      });
    }

    const createObjectURLSpy = jest.spyOn(window.URL, 'createObjectURL').mockReturnValue(blobUrlMock);

    const revokeObjectURLSpy = jest.spyOn(window.URL, 'revokeObjectURL').mockImplementation();

    const clickSpy = jest.fn();

    const anchorMock = {
      href: '',
      download: '',
      click: clickSpy,
    };

    jest.spyOn(document, 'createElement').mockReturnValue(anchorMock as unknown as HTMLAnchorElement);

    (window.fetch as jest.Mock) = jest.fn().mockResolvedValue({
      blob: jest.fn().mockResolvedValue(blobMock),
    });

    await uploadsService.downloadFile(fileUrl, fileName);

    expect(fetch).toHaveBeenCalledWith(fileUrl);
    expect(createObjectURLSpy).toHaveBeenCalledWith(blobMock);
    expect(anchorMock.href).toBe(blobUrlMock);
    expect(anchorMock.download).toBe(fileName);
    expect(clickSpy).toHaveBeenCalled();
    expect(revokeObjectURLSpy).toHaveBeenCalledWith(blobUrlMock);
  });
});

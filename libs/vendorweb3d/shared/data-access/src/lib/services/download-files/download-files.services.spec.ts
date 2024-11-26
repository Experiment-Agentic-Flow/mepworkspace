import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockModule } from 'ng-mocks';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { MOCK_DOWNLOAD_FILES } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadFilesService } from './download-files.services';
import { Vendorweb3dSharedDataAccessModule } from '../../vendorweb3d-shared-data-access.module';

describe('DownloadFilesService', () => {
  let httpTestingController: HttpTestingController;
  let downloadFilesService: DownloadFilesService;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  const setupTestBed = (env: string) => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSharedDataAccessModule)],
      providers: [
        DownloadFilesService,
        { provide: CONTENT_BASE_URI, useValue: baseUri },
        { provide: ENVIRONMENT_TYPE, useValue: env },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    downloadFilesService = TestBed.inject(DownloadFilesService);
  };

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    setupTestBed('dev');
    expect(downloadFilesService).toBeTruthy();
  });

  describe('getDownloadHistory', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get download history successfully', () => {
      const mockItems = { items: [], totalCount: 0 };
      downloadFilesService.getDownloadHistory(10, 1).subscribe((data) => {
        expect(data).toEqual(mockItems);
      });

      const req = httpTestingController.expectOne(
        `${baseUri}/filedownloads/userdownloadhistory?pageSize=10&pageNumber=1`
      );
      expect(req.request.method).toEqual('GET');
      req.flush(mockItems);
    });

    it('should handle errors when getting download history', () => {
      downloadFilesService.getDownloadHistory(10, 1).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });

      const req = httpTestingController.expectOne(
        `${baseUri}/filedownloads/userdownloadhistory?pageSize=10&pageNumber=1`
      );
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('downloadFiles', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get download files successfully', () => {
      const mockItems = { items: [], totalCount: 0 };
      const params = [{ productId: 1, fileTypes: ['itm'] }];
      downloadFilesService.downloadFiles(params).subscribe((data) => {
        expect(data).toEqual(MOCK_DOWNLOAD_FILES);
      });

      const req = httpTestingController.expectOne(`${baseUri}/filedownloads`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(params);
      req.flush(mockItems);
    });

    it('should handle errors when getting download history', () => {
      const params = [{ productId: 1, fileTypes: ['itm'] }];
      downloadFilesService.downloadFiles(params).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/filedownloads`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('downloadCSV', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get download files successfully', () => {
      const mockItems = '';
      downloadFilesService.downloadCSV().subscribe((data) => {
        expect(data).toEqual(mockItems);
      });

      const req = httpTestingController.expectOne(`${baseUri}/filedownloads/productinformation`);
      expect(req.request.method).toEqual('GET');

      req.flush(mockItems);
    });

    it('should handle errors when downloading csv', () => {
      downloadFilesService.downloadCSV().subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/filedownloads/productinformation`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });
});

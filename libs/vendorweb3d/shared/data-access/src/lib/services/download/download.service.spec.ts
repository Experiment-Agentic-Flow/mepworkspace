import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { MockModule } from 'ng-mocks';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { MOCK_DOWNLOAD_FILES } from '@hcworkspace/vendorweb3d/shared/model';
import { DownloadService } from './download.service';
import { Vendorweb3dSharedDataAccessModule } from '../../vendorweb3d-shared-data-access.module';

describe('DownloadFilesService', () => {
  let httpTestingController: HttpTestingController;
  let downloadFilesService: DownloadService;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  const setupTestBed = (env: string) => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSharedDataAccessModule)],
      providers: [
        DownloadService,
        { provide: CONTENT_BASE_URI, useValue: baseUri },
        { provide: ENVIRONMENT_TYPE, useValue: env },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    downloadFilesService = TestBed.inject(DownloadService);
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
      const payload = [{ productId: 1, fileTypes: ['itm'] }];
      const challenge = 'jbereuvuio388483u93u4t0innorbinrb';
      downloadFilesService.downloadFiles(payload, challenge).subscribe((data) => {
        expect(data).toEqual(MOCK_DOWNLOAD_FILES);
      });

      const req = httpTestingController.expectOne(`${baseUri}/filedownloads`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ fileDownloads: payload, challenge });
      req.flush(mockItems);
    });

    it('should handle errors when getting download history', () => {
      const params = [{ productId: 1, fileTypes: ['itm'] }];
      const challenge = 'jbereuvuio388483u93u4t0innorbinrb';
      downloadFilesService.downloadFiles(params, challenge).subscribe({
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

  describe('challengeURL', () => {
    it('should get challenge url', () => {
      const expectedUrl = baseUri + '/challenge';
      expect(downloadFilesService.getChallengeUrl()).toBe(expectedUrl);
    });
  });
});

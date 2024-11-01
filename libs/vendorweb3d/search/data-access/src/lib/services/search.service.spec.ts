import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SearchService } from '../services/search.service';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dSearchDataAccessModule } from '@hcworkspace/vendorweb3d/search/data-access';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';
import { FILTERS_DATA_MOCK } from '@hcworkspace/vendorweb3d/search/model';
import { MOCK_DOWNLOAD_FILES } from '@hcworkspace/vendorweb3d/shared/model';

describe('SearchService', () => {
  let httpTestingController: HttpTestingController;
  let searchService: SearchService;
  const baseUri = 'https://cloud.dev.api.trimblecloud.com';

  const setupTestBed = (env: string) => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSearchDataAccessModule)],
      providers: [
        SearchService,
        { provide: CONTENT_BASE_URI, useValue: baseUri },
        { provide: ENVIRONMENT_TYPE, useValue: env },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    searchService = TestBed.inject(SearchService);
  };

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should be created', () => {
    setupTestBed('dev');
    expect(searchService).toBeTruthy();
  });

  describe('getTree', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get tree data successfully', () => {
      const mockTreeData: TreeNode[] = [{ folders: [], name: 'Test Tree' }];

      searchService.getTree().subscribe((data) => {
        expect(data).toEqual(mockTreeData);
      });

      const req = httpTestingController.expectOne(`${baseUri}/foldertreeview`);
      expect(req.request.method).toEqual('GET');
      req.flush({ folders: mockTreeData });
    });

    it('should handle errors when getting tree data', () => {
      searchService.getTree().subscribe({
        next: () => fail('should have failed with a 500 error'),
        error: (error) => {
          expect(error.status).toEqual(500);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/foldertreeview`);
      req.flush('Failed to load tree data', { status: 500, statusText: 'Server Error' });
    });
  });

  describe('getItems', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get items successfully', () => {
      const mockItems = { results: [], totalCount: 0 };

      searchService.getItems('mock-search-key', 10, 1, []).subscribe((data) => {
        expect(data).toEqual(mockItems);
      });

      const req = httpTestingController.expectOne(`${baseUri}/products/searches?pageSize=10&pageNumber=1`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ searchText: 'mock-search-key', filters: [] });
      req.flush(mockItems);
    });

    it('should handle errors when getting items', () => {
      searchService.getItems('mock-search-key', 10, 1, []).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/products/searches?pageSize=10&pageNumber=1`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('getFilters', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get filters successfully', () => {
      searchService.getFilters().subscribe((data) => {
        expect(data).toEqual(FILTERS_DATA_MOCK);
      });

      const req = httpTestingController.expectOne(`${baseUri}/filters`);
      expect(req.request.method).toEqual('GET');
      req.flush(FILTERS_DATA_MOCK);
    });

    it('should handle errors when getting filters', () => {
      searchService.getFilters().subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/filters`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });

  describe('getDownloadHistory', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get download history successfully', () => {
      const mockItems = { items: [], totalCount: 0 };
      searchService.getDownloadHistory(10, 1).subscribe((data) => {
        expect(data).toEqual(mockItems);
      });

      const req = httpTestingController.expectOne(`${baseUri}/filedownloads/userdownloadhistory?pageSize=10&pageNumber=1`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockItems);
    });

    it('should handle errors when getting download history', () => {
      searchService.getDownloadHistory(10, 1).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/filedownloads/userdownloadhistory?pageSize=10&pageNumber=1`);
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
      searchService.downloadFiles(params).subscribe((data) => {
        expect(data).toEqual(MOCK_DOWNLOAD_FILES);
      });

      const req = httpTestingController.expectOne(`${baseUri}/filedownloads`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual(params);
      req.flush(mockItems);
    });

    it('should handle errors when getting download history', () => {
      const params = [{ productId: 1, fileTypes: ['itm'] }];
      searchService.downloadFiles(params).subscribe({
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
      searchService.downloadCSV().subscribe((data) => {
        expect(data).toEqual(mockItems);
      });

      const req = httpTestingController.expectOne(`${baseUri}/filedownloads/productinformation`);
      expect(req.request.method).toEqual('GET');

      req.flush(mockItems);
    });

    it('should handle errors when downloading csv', () => {
      searchService.downloadCSV().subscribe({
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

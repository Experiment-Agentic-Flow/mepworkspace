import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SearchService } from '../services/search.service';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dSearchDataAccessModule } from '@hcworkspace/vendorweb3d/search/data-access';
import { BUILDING_DATA_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { ENVIRONMENT_TYPE } from '@hcworkspace/shared/platform/tokens';

describe('SearchService', () => {
  let httpTestingController: HttpTestingController;
  let searchService: SearchService;
  const baseUri = 'https://dev-buildingdata.mepdevelopment.net';

  const setupTestBed = (env: string) => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSearchDataAccessModule)],
      providers: [
        SearchService,
        { provide: BUILDING_DATA_BASE_URI, useValue: baseUri },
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

      const req = httpTestingController.expectOne(`${baseUri}/industry-data-link/v1/FolderTreeView`);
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

      const req = httpTestingController.expectOne(`${baseUri}/industry-data-link/v1/FolderTreeView`);
      req.flush('Failed to load tree data', { status: 500, statusText: 'Server Error' });
    });
  });

  describe('getItems', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get items successfully', () => {
      const mockItems = { results: [], totalCount: 0 };

      searchService.getItems('mock-search-key', 0, 10).subscribe((data) => {
        expect(data).toEqual(mockItems);
      });

      const req = httpTestingController.expectOne(`${baseUri}/v1/fittingdata/query`);
      expect(req.request.method).toEqual('POST');
      expect(req.request.body).toEqual({ searchWords: 'mock-search-key', startIndex: 0, recordCount: 10 });
      req.flush(mockItems);
    });

    it('should handle errors when getting items', () => {
      searchService.getItems('mock-search-key', 0, 10).subscribe({
        next: () => fail('should have failed with a 400 error'),
        error: (error) => {
          expect(error.status).toEqual(400);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/v1/fittingdata/query`);
      req.flush('Invalid request', { status: 400, statusText: 'Bad Request' });
    });
  });
});

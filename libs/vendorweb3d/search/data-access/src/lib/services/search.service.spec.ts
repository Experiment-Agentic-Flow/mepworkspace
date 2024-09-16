import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SearchService } from '../services/search.service';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dSearchDataAccessModule } from '@hcworkspace/vendorweb3d/search/data-access';
import { BUILDING_DATA_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { DEV_API_KEY, STG_API_KEY, PROD_API_KEY, IMAGES_FOLDER, USER_KEY } from './constants';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { MaterialSchedule } from '../../../../model/src/lib/models/schedule.model';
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
      const mockTreeData: TreeNode[] = [{ folders: [], name: 'Test Tree', schedules: null }];

      searchService.getTree().subscribe((data) => {
        expect(data).toEqual(mockTreeData);
      });

      const req = httpTestingController.expectOne(`${baseUri}/v1/tree/fab-2020`);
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

      const req = httpTestingController.expectOne(`${baseUri}/v1/tree/fab-2020`);
      req.flush('Failed to load tree data', { status: 500, statusText: 'Server Error' });
    });
  });

  describe('getScheduleDataById', () => {
    beforeEach(() => {
      setupTestBed('dev');
    });

    it('should get schedule data successfully', () => {
      const mockSchedule: MaterialSchedule = {
        data: {
          id: '1',
          name: 'Steel',
          path: 'ABB\\Steel',
          fittings: [],
        },
      };

      searchService.getScheduleDataById('1').subscribe((data) => {
        expect(data).toEqual(mockSchedule);
      });

      const req = httpTestingController.expectOne(`${baseUri}/v2/schedules/1`);
      expect(req.request.method).toEqual('GET');
      req.flush(mockSchedule);
    });

    it('should handle errors when getting schedule data', () => {
      searchService.getScheduleDataById('1').subscribe({
        next: () => fail('should have failed with a 404 error'),
        error: (error) => {
          expect(error.status).toEqual(404);
        },
      });

      const req = httpTestingController.expectOne(`${baseUri}/v2/schedules/1`);
      req.flush('Schedule not found', { status: 404, statusText: 'Not Found' });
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

  describe('createHeaders', () => {
    it('should create headers with default values for dev environment', () => {
      setupTestBed('dev');
      const headers = searchService['createHeaders']();
      expect(headers.get('Content-Type')).toEqual('application/json');
      expect(headers.get('accept')).toEqual('application/json');
      expect(headers.get('user-Key')).toEqual(USER_KEY);
      expect(headers.get('api-key')).toEqual(DEV_API_KEY);
      expect(headers.get('imagesFolder')).toEqual('');
    });

    it('should create headers with a specific imagesFolder value for dev environment', () => {
      setupTestBed('dev');
      const headers = searchService['createHeaders'](IMAGES_FOLDER.SYSQUE);
      expect(headers.get('Content-Type')).toEqual('application/json');
      expect(headers.get('accept')).toEqual('application/json');
      expect(headers.get('user-Key')).toEqual(USER_KEY);
      expect(headers.get('api-key')).toEqual(DEV_API_KEY);
      expect(headers.get('imagesFolder')).toEqual(IMAGES_FOLDER.SYSQUE);
    });

    it('should create headers for stg environment', () => {
      setupTestBed('stg');
      const headers = searchService['createHeaders']();
      expect(headers.get('Content-Type')).toEqual('application/json');
      expect(headers.get('accept')).toEqual('application/json');
      expect(headers.get('user-Key')).toEqual(USER_KEY);
      expect(headers.get('api-key')).toEqual(STG_API_KEY);
      expect(headers.get('imagesFolder')).toEqual('');
    });

    it('should create headers for prod environment', () => {
      setupTestBed('prod');
      const headers = searchService['createHeaders']();
      expect(headers.get('Content-Type')).toEqual('application/json');
      expect(headers.get('accept')).toEqual('application/json');
      expect(headers.get('user-Key')).toEqual(USER_KEY);
      expect(headers.get('api-key')).toEqual(PROD_API_KEY);
      expect(headers.get('imagesFolder')).toEqual('');
    });
  });
});

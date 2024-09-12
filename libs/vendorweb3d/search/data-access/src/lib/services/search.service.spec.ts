import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { SearchService } from '../services/search.service';
import { MockModule } from 'ng-mocks';
import { Vendorweb3dSearchDataAccessModule } from '@hcworkspace/vendorweb3d/search/data-access';
import { BUILDING_DATA_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { API_KEY, IMAGES_FOLDER, USER_KEY } from './constants';

describe('SearchService', () => {
  const mockTreeDataResponse: TreeNode = {
    folders: [
      {
        folders: [
          {
            folders: [
              {
                folders: [],
                name: 'Stainless Steel',
                schedules: [
                  {
                    id: '65299b4d043e3eaadcf1a6a6',
                    name: 'Pressure',
                    path: '.\\Imperial\\Accessories\\ABB\\SS Pressure Transmitter Thrd\\Stainless Steel\\Pressure',
                  },
                ],
              },
            ],
            name: 'SS Pressure Transmitter Thrd',
            schedules: null,
          },
        ],
        name: 'ABB',
        schedules: null,
      },
    ],
    name: 'ABB',
    schedules: null,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, MockModule(Vendorweb3dSearchDataAccessModule)],
      providers: [
        SearchService,
        { provide: BUILDING_DATA_BASE_URI, useFactory: () => 'https://dev-buildingdata.mepdevelopment.net' },
      ],
    });
  });

  it('should be created', () => {
    const searchService: SearchService = TestBed.inject(SearchService);
    expect(searchService).toBeTruthy();
  });

  it('should get tree data', () => {
    const buildingDataURI = TestBed.inject(BUILDING_DATA_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SearchService = TestBed.inject(SearchService);

    subject.getTree().subscribe();

    const request = httpTestingController.expectOne(`${buildingDataURI}/v1/tree/fab-2020`);

    expect(request.request.method).toEqual('GET');
  });

  it('should get schedule data', () => {
    const buildingDataURI = TestBed.inject(BUILDING_DATA_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);
    const subject: SearchService = TestBed.inject(SearchService);

    subject.getScheduleDataById('test').subscribe();

    const request = httpTestingController.expectOne(`${buildingDataURI}/v2/schedules/test`);
    expect(request.request.method).toEqual('GET');
  });

  describe('createHeaders', () => {
    it('should create headers with default values', () => {
      const subject: SearchService = TestBed.inject(SearchService);
      const headers = subject['createHeaders']();
      expect(headers.get('Content-Type')).toEqual('application/json');
      expect(headers.get('accept')).toEqual('application/json');
      expect(headers.get('user-Key')).toEqual(USER_KEY);
      expect(headers.get('api-key')).toEqual(API_KEY);
      expect(headers.get('imagesFolder')).toEqual('');
    });

    it('should create headers with a specific imagesFolder value', () => {
      const subject: SearchService = TestBed.inject(SearchService);
      const headers = subject['createHeaders'](IMAGES_FOLDER.SYSQUE);
      expect(headers.get('Content-Type')).toEqual('application/json');
      expect(headers.get('accept')).toEqual('application/json');
      expect(headers.get('user-Key')).toEqual(USER_KEY);
      expect(headers.get('api-key')).toEqual(API_KEY);
      expect(headers.get('imagesFolder')).toEqual(IMAGES_FOLDER.SYSQUE);
    });
  });
});

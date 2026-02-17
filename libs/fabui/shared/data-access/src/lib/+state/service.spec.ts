import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { API_SERVICE_BASE_URI } from '@hcworkspace/fabui/shared/data-access';
import { DataAccessFacade } from './facade';
import { DataAccessService } from './service';

describe('DataAccessService', () => {
  let service: DataAccessService;
  let httpClient: jest.Mocked<HttpClient>;
  let facade: jest.Mocked<DataAccessFacade>;
  let apiBaseUri: string;

  beforeEach(() => {
    apiBaseUri = 'http://api.test';
    const httpClientMock = {
      post: jest.fn(),
      get: jest.fn(),
      put: jest.fn(),
      delete: jest.fn(),
    };

    const facadeMock = {
      mockDataMode: jest.fn().mockReturnValue(false),
      sandboxMode: jest.fn().mockReturnValue(false),
    };

    TestBed.configureTestingModule({
      providers: [
        DataAccessService,
        { provide: HttpClient, useValue: httpClientMock },
        { provide: DataAccessFacade, useValue: facadeMock },
        { provide: API_SERVICE_BASE_URI, useValue: apiBaseUri },
      ],
    });

    service = TestBed.inject(DataAccessService);
    httpClient = TestBed.inject(HttpClient) as jest.Mocked<HttpClient>;
    facade = TestBed.inject(DataAccessFacade) as jest.Mocked<DataAccessFacade>;
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getPicklists', () => {
    it('should construct correct URL with multiple list names', (done) => {
      const mockApiResponse = {
        picklists: [
          {
            name: 'status',
            items: [
              { value: 'active', label: 'Active' },
              { value: 'pending', label: 'Pending' },
            ],
          },
          {
            name: 'priority',
            items: [
              { value: 'high', label: 'High' },
              { value: 'low', label: 'Low' },
            ],
          },
        ],
      };

      httpClient.get.mockReturnValue(of(mockApiResponse));

      service.getPicklists(['status', 'priority']).subscribe((result) => {
        expect(httpClient.get).toHaveBeenCalledWith(`${apiBaseUri}/picklists?list=status&list=priority`);
        done();
      });
    });

    it('should map API response to correct format', (done) => {
      const mockApiResponse = {
        picklists: [
          {
            name: 'status',
            items: [
              { value: 'active', label: 'Active' },
              { value: 'pending', label: 'Pending' },
            ],
          },
          {
            name: 'priority',
            items: [
              { value: 'high', label: 'High' },
              { value: 'low', label: 'Low' },
            ],
          },
        ],
      };

      httpClient.get.mockReturnValue(of(mockApiResponse));

      service.getPicklists(['status', 'priority']).subscribe((result) => {
        expect(result).toEqual([
          {
            listName: 'status',
            list: [
              { key: 'active', value: 'Active' },
              { key: 'pending', value: 'Pending' },
            ],
          },
          {
            listName: 'priority',
            list: [
              { key: 'high', value: 'High' },
              { key: 'low', value: 'Low' },
            ],
          },
        ]);
        done();
      });
    });

    it('should handle single list name', (done) => {
      const mockApiResponse = {
        picklists: [
          {
            name: 'materialType',
            items: [
              { value: 'steel', label: 'Steel' },
              { value: 'aluminum', label: 'Aluminum' },
            ],
          },
        ],
      };

      httpClient.get.mockReturnValue(of(mockApiResponse));

      service.getPicklists(['materialType']).subscribe((result) => {
        expect(httpClient.get).toHaveBeenCalledWith(`${apiBaseUri}/picklists?list=materialType`);
        expect(result).toHaveLength(1);
        expect(result[0].listName).toBe('materialType');
        expect(result[0].list).toHaveLength(2);
        done();
      });
    });

    it('should handle empty list names array', (done) => {
      const mockApiResponse = {
        picklists: [],
      };

      httpClient.get.mockReturnValue(of(mockApiResponse));

      service.getPicklists([]).subscribe((result) => {
        expect(httpClient.get).toHaveBeenCalledWith(`${apiBaseUri}/picklists?`);
        expect(result).toEqual([]);
        done();
      });
    });

    it('should handle API errors', (done) => {
      const error = { status: 500, message: 'Internal Server Error' };
      httpClient.get.mockReturnValue(throwError(() => error));

      service.getPicklists(['status']).subscribe({
        next: () => fail('Should have errored'),
        error: (err) => {
          expect(err).toEqual(error);
          expect(httpClient.get).toHaveBeenCalledWith(`${apiBaseUri}/picklists?list=status`);
          done();
        },
      });
    });
  });
});

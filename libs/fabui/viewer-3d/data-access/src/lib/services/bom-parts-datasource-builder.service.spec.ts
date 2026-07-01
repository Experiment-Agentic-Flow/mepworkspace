import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { LoadOptions } from 'devextreme/data';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { of, Subject, throwError } from 'rxjs';

import { BomPartsDataSourceBuilderService } from './bom-parts-datasource-builder.service';

declare const require: (moduleName: string) => unknown;

jest.mock('devextreme/data/custom_store', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('devextreme/data/data_source', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('@hcworkspace/fabui/viewer3D/data-access', () => ({
  API_SERVICE_BASE_URI: Symbol('API_SERVICE_BASE_URI'),
}));

jest.mock('@hcworkspace/hcui/takeoff/shared/util', () => ({
  buildDxQueryParams: jest.fn(),
}));

jest.mock('@hcworkspace/shared/user-interface/mep-toast', () => ({
  MepToastService: class {
    error = jest.fn();
  },
}));

const { API_SERVICE_BASE_URI } = require('@hcworkspace/fabui/viewer3D/data-access') as {
  API_SERVICE_BASE_URI: unknown;
};
const MockCustomStoreCtor = CustomStore as unknown as jest.Mock;
const MockDataSourceCtor = DataSource as unknown as jest.Mock;
const { buildDxQueryParams } = require('@hcworkspace/hcui/takeoff/shared/util') as {
  buildDxQueryParams: jest.Mock;
};
const mockBuildDxQueryParams = buildDxQueryParams as jest.Mock;
const { MepToastService } = require('@hcworkspace/shared/user-interface/mep-toast') as {
  MepToastService: unknown;
};

describe('BomPartsDataSourceBuilderService', () => {
  const CORSA_BASE = 'https://corsa.example.com/api';

  let subject: BomPartsDataSourceBuilderService;
  let httpClientMock: { get: jest.Mock };
  let toastServiceMock: { error: jest.Mock };

  const captureLoadFn = (): ((opts: LoadOptions) => Promise<unknown>) => MockCustomStoreCtor.mock.calls[0][0].load;

  const makePart = (overrides: Record<string, unknown> = {}) => ({
    id: 'part-1',
    partId: 'pid-1',
    data: {
      productName: 'Steel Pipe',
      domain: 'Mechanical',
      category: 'Pipe',
      partType: 'Standard',
      size: '2in',
      length: 10,
      weight: 5,
    },
    quantity: 3,
    ...overrides,
  });

  beforeEach(() => {
    jest.resetAllMocks();

    MockCustomStoreCtor.mockImplementation((opts: unknown) => opts);
    MockDataSourceCtor.mockImplementation((opts: unknown) => ({ ...(opts as object), reload: jest.fn() }));
    mockBuildDxQueryParams.mockReturnValue({});

    httpClientMock = { get: jest.fn() };
    toastServiceMock = { error: jest.fn() };

    TestBed.configureTestingModule({
      providers: [
        BomPartsDataSourceBuilderService,
        { provide: HttpClient, useValue: httpClientMock },
        { provide: API_SERVICE_BASE_URI, useValue: CORSA_BASE },
        { provide: MepToastService, useValue: toastServiceMock },
      ],
    });

    subject = TestBed.inject(BomPartsDataSourceBuilderService);
  });

  // ─── getDataSource ────────────────────────────────────────────────────────────

  describe('getDataSource', () => {
    it('should return a DataSource instance', () => {
      const result = subject.getDataSource(undefined, undefined);

      expect(MockDataSourceCtor).toHaveBeenCalledTimes(1);
      expect(result).toBeDefined();
    });

    it('should create a CustomStore with key "id"', () => {
      subject.getDataSource(undefined, undefined);

      expect(MockCustomStoreCtor).toHaveBeenCalledTimes(1);
      expect(MockCustomStoreCtor.mock.calls[0][0].key).toBe('id');
    });

    it('should create a DataSource with reshapeOnPush true', () => {
      subject.getDataSource(undefined, undefined);

      const dsOptions = MockDataSourceCtor.mock.calls[0][0] as Record<string, unknown>;
      expect(dsOptions['reshapeOnPush']).toBe(true);
    });

    it('should clear the flat BOM cache when getDataSource is called again', async () => {
      // Arrange — first data source populates the cache
      httpClientMock.get.mockReturnValueOnce(of({ data: [makePart({ id: 'p1' })], totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      await captureLoadFn()({});

      // Act — second getDataSource; fresh load should return new data, not cached p1
      httpClientMock.get.mockReturnValueOnce(of({ data: [makePart({ id: 'p2' })], totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      const load2 = (MockCustomStoreCtor.mock.calls[1][0] as { load: (opts: LoadOptions) => Promise<unknown> }).load;
      const result = (await load2({})) as { data: Array<{ id: string }> };

      // Assert — cache was cleared, so p2 (not stale p1) is returned
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe('p2');
    });
  });

  // ─── load callback — request shape ───────────────────────────────────────────

  describe('load callback — request', () => {
    it('should pass LoadOptions to buildDxQueryParams', async () => {
      // Arrange
      const loadOptions: LoadOptions = { skip: 0, take: 20 };
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);

      // Act
      await captureLoadFn()(loadOptions);

      // Assert
      expect(mockBuildDxQueryParams).toHaveBeenCalledWith(loadOptions);
    });

    it('should include bomgrouped:true in the HTTP request params', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);

      // Act
      await captureLoadFn()({});

      // Assert
      const params = httpClientMock.get.mock.calls[0][1].params;
      expect(params.bomgrouped).toBe(true);
    });

    it('should include projectid and modelid params when provided', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource('proj-1', 'model-42');

      // Act
      await captureLoadFn()({});

      // Assert
      const params = httpClientMock.get.mock.calls[0][1].params;
      expect(params.projectid).toBe('proj-1');
      expect(params.modelid).toBe('model-42');
    });

    it('should omit projectid and modelid when not provided', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);

      // Act
      await captureLoadFn()({});

      // Assert
      const params = httpClientMock.get.mock.calls[0][1].params;
      expect(params).not.toHaveProperty('projectid');
      expect(params).not.toHaveProperty('modelid');
    });

    it('should request the correct URL', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);

      // Act
      await captureLoadFn()({});

      // Assert
      expect(httpClientMock.get).toHaveBeenCalledWith(`${CORSA_BASE}/part/search`, expect.any(Object));
    });
  });

  // ─── load callback — flat response ───────────────────────────────────────────

  describe('load callback — flat response', () => {
    it('should map part data to BOMItem shape', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [makePart()], totalCount: 1 }));
      subject.getDataSource(undefined, undefined);

      // Act
      const result = (await captureLoadFn()({})) as { data: unknown[]; totalCount: number };

      // Assert
      expect(result.data[0]).toEqual({
        id: 'part-1',
        partId: 'pid-1',
        productName: 'Steel Pipe',
        domain: 'Mechanical',
        category: 'Pipe',
        partType: 'Standard',
        quantity: 3,
        length: 10,
        totalWeight: 15,
        status: '',
        size: '2in',
        weight: 5,
      });
      expect(result.totalCount).toBe(1);
    });

    it('should map multiple parts', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [makePart({ id: 'p1' }), makePart({ id: 'p2' })], totalCount: 2 }));
      subject.getDataSource(undefined, undefined);

      // Act
      const result = (await captureLoadFn()({})) as { data: Array<{ id: string }> };

      // Assert
      expect(result.data).toHaveLength(2);
      expect(result.data[0].id).toBe('p1');
      expect(result.data[1].id).toBe('p2');
    });

    it('should return empty data array when response has no parts', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);

      // Act
      const result = (await captureLoadFn()({})) as { data: unknown[] };

      // Assert
      expect(result.data).toEqual([]);
    });
  });

  // ─── load callback — grouped response ────────────────────────────────────────

  describe('load callback — grouped response', () => {
    it('should include groupCount when grouped load options are provided', async () => {
      // Arrange
      const grouped = [{ key: 'Mechanical', items: null, count: 5 }];
      httpClientMock.get.mockReturnValue(of({ data: grouped, totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      const groupedLoadOptions = { group: [{ selector: 'domain' }] } as unknown as LoadOptions;

      // Act
      const result = (await captureLoadFn()(groupedLoadOptions)) as Record<string, unknown>;

      // Assert
      expect(result['groupCount']).toBe(1);
      expect(result['totalCount']).toBe(1);
    });

    it('should include groupCount when grouped request returns empty data', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);
      const groupedLoadOptions = { group: [{ selector: 'domain' }] } as unknown as LoadOptions;

      // Act
      const result = (await captureLoadFn()(groupedLoadOptions)) as Record<string, unknown>;

      // Assert
      expect(result['data']).toEqual([]);
      expect(result['totalCount']).toBe(0);
      expect(result['groupCount']).toBe(0);
    });

    it('should pass null items through as null', async () => {
      // Arrange
      const grouped = [{ key: 'Mechanical', items: null }];
      httpClientMock.get.mockReturnValue(of({ data: grouped, totalCount: 1 }));
      subject.getDataSource(undefined, undefined);

      // Act
      const groupedLoadOptions = { group: [{ selector: 'domain' }] } as unknown as LoadOptions;

      const result = (await captureLoadFn()(groupedLoadOptions)) as { data: Array<{ items: null }> };

      // Assert
      expect(result.data[0].items).toBeNull();
    });

    it('should return empty array for empty grouped items', async () => {
      // Arrange
      const grouped = [{ key: 'Mechanical', items: [] }];
      httpClientMock.get.mockReturnValue(of({ data: grouped, totalCount: 1 }));
      subject.getDataSource(undefined, undefined);

      // Act
      const groupedLoadOptions = { group: [{ selector: 'domain' }] } as unknown as LoadOptions;

      const result = (await captureLoadFn()(groupedLoadOptions)) as { data: Array<{ items: unknown[] }> };

      // Assert
      expect(result.data[0].items).toEqual([]);
    });

    it('should map non-null leaf items to BOMItems', async () => {
      // Arrange
      const grouped = [{ key: 'Mechanical', items: [makePart()] }];
      httpClientMock.get.mockReturnValue(of({ data: grouped, totalCount: 1 }));
      subject.getDataSource(undefined, undefined);

      // Act
      const groupedLoadOptions = { group: [{ selector: 'domain' }] } as unknown as LoadOptions;

      const result = (await captureLoadFn()(groupedLoadOptions)) as {
        data: Array<{ items: Array<{ productName: string }> }>;
      };

      // Assert
      expect(result.data[0].items[0].productName).toBe('Steel Pipe');
    });

    it('should recursively map nested grouped items', async () => {
      // Arrange
      const nested = { key: 'Pipe', items: [makePart()] };
      const grouped = [{ key: 'Mechanical', items: [nested] }];
      httpClientMock.get.mockReturnValue(of({ data: grouped, totalCount: 1 }));
      subject.getDataSource(undefined, undefined);

      // Act
      const groupedLoadOptions = { group: [{ selector: 'domain' }] } as unknown as LoadOptions;

      const result = (await captureLoadFn()(groupedLoadOptions)) as {
        data: Array<{ items: Array<{ key: string; items: Array<{ productName: string }> }> }>;
      };

      // Assert
      expect(result.data[0].items[0].key).toBe('Pipe');
      expect(result.data[0].items[0].items[0].productName).toBe('Steel Pipe');
    });
  });

  // ─── error handling ───────────────────────────────────────────────────────────

  describe('error handling', () => {
    it('should show a toast with the error message when the HTTP call fails', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(throwError(() => new Error('Network error')));
      subject.getDataSource(undefined, undefined);

      // Act
      await expect(captureLoadFn()({})).rejects.toThrow('Network error');

      // Assert
      expect(toastServiceMock.error).toHaveBeenCalledWith('Network error');
    });

    it('should rethrow the error after showing the toast', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(throwError(() => new Error('Timeout')));
      subject.getDataSource(undefined, undefined);

      // Act & Assert
      await expect(captureLoadFn()({})).rejects.toThrow('Timeout');
    });
  });

  // ─── load callback — overlapping requests ────────────────────────────────────

  describe('load callback — overlapping requests', () => {
    it('should return a canceled result for a superseded grouped load', async () => {
      // Arrange
      const firstRequest$ = new Subject<{ data: any[]; totalCount: number }>();
      httpClientMock.get
        .mockReturnValueOnce(firstRequest$.asObservable())
        .mockReturnValueOnce(of({ data: [makePart()], totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      const load = captureLoadFn();
      const groupedLoadOptions = { group: [{ selector: 'domain' }] } as unknown as LoadOptions;

      // Act
      const firstPromise = load(groupedLoadOptions);
      const secondResult = (await load({})) as Record<string, unknown>;
      const firstResult = (await firstPromise) as Record<string, unknown>;

      // Assert
      expect(httpClientMock.get).toHaveBeenCalledTimes(2);
      expect(secondResult['totalCount']).toBe(1);
      expect(firstResult['data']).toEqual([]);
      expect(firstResult['totalCount']).toBe(0);
      expect(firstResult['groupCount']).toBe(0);
    });

    it('should return a canceled result without groupCount for a superseded flat load', async () => {
      // Arrange
      const firstRequest$ = new Subject<{ data: any[]; totalCount: number }>();
      httpClientMock.get
        .mockReturnValueOnce(firstRequest$.asObservable())
        .mockReturnValueOnce(of({ data: [makePart()], totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      const load = captureLoadFn();

      // Act
      const firstPromise = load({});
      const secondResult = (await load({})) as Record<string, unknown>;
      const firstResult = (await firstPromise) as Record<string, unknown>;

      // Assert
      expect(httpClientMock.get).toHaveBeenCalledTimes(2);
      expect(secondResult['totalCount']).toBe(1);
      expect(firstResult['data']).toEqual([]);
      expect(firstResult['totalCount']).toBe(0);
      expect(firstResult).not.toHaveProperty('groupCount');
    });
  });

  // ─── load callback — flat cache ──────────────────────────────────────────────

  describe('load callback — flat cache', () => {
    it('should request with skip 0 and take 500 for the initial flat fetch', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);

      // Act
      await captureLoadFn()({});

      // Assert
      const params = httpClientMock.get.mock.calls[0][1].params;
      expect(params.skip).toBe(0);
      expect(params.take).toBe(500);
    });

    it('should serve subsequent pages from cache without making additional HTTP requests', async () => {
      // Arrange — skip-absent load populates cache with p1 and p2
      httpClientMock.get.mockReturnValue(of({ data: [makePart({ id: 'p1' }), makePart({ id: 'p2' })], totalCount: 2 }));
      subject.getDataSource(undefined, undefined);
      const load = captureLoadFn();

      // Act
      await load({}); // populates cache
      const page2 = (await load({ skip: 1, take: 1 } as unknown as LoadOptions)) as {
        data: Array<{ id: string }>;
        totalCount: number;
      };

      // Assert — only one HTTP call; page 2 is sliced from cache
      expect(httpClientMock.get).toHaveBeenCalledTimes(1);
      expect(page2.data.map((p) => p.id)).toEqual(['p2']);
      expect(page2.totalCount).toBe(2);
    });

    it('should rebuild the cache and make a new HTTP request when skip is 0', async () => {
      // Arrange
      httpClientMock.get
        .mockReturnValueOnce(of({ data: [makePart({ id: 'p1' })], totalCount: 1 }))
        .mockReturnValueOnce(of({ data: [makePart({ id: 'p2' })], totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      const load = captureLoadFn();

      // Act — first load then a fresh skip:0 load (simulates filter/sort change)
      await load({});
      const refreshed = (await load({ skip: 0 } as unknown as LoadOptions)) as {
        data: Array<{ id: string }>;
      };

      // Assert — two HTTP calls; refreshed load returns new data
      expect(httpClientMock.get).toHaveBeenCalledTimes(2);
      expect(refreshed.data.map((p) => p.id)).toEqual(['p2']);
    });

    it('should fetch additional Corsa pages when totalItems exceeds 500', async () => {
      // Arrange — first page: 500 items, totalCount 501 → one extra page required
      const page1Items = Array.from({ length: 500 }, (_, i) => makePart({ id: `p${i}` }));
      const page2Items = [makePart({ id: 'p500' })];
      httpClientMock.get
        .mockReturnValueOnce(of({ data: page1Items, totalCount: 501 }))
        .mockReturnValueOnce(of({ data: page2Items, totalCount: 501 }));
      subject.getDataSource(undefined, undefined);

      // Act
      const result = (await captureLoadFn()({})) as { data: unknown[]; totalCount: number };

      // Assert — two HTTP calls; totalCount reflects all 501 unique items
      expect(httpClientMock.get).toHaveBeenCalledTimes(2);
      expect(result.totalCount).toBe(501);
    });

    it('should deduplicate items with the same id across multiple fetched pages', async () => {
      // Arrange — page 2 contains p0 again (boundary duplicate from Corsa pagination)
      const page1Items = Array.from({ length: 500 }, (_, i) => makePart({ id: `p${i}` }));
      const page2Items = [makePart({ id: 'p0' }), makePart({ id: 'p500' })];
      httpClientMock.get
        .mockReturnValueOnce(of({ data: page1Items, totalCount: 502 }))
        .mockReturnValueOnce(of({ data: page2Items, totalCount: 502 }));
      subject.getDataSource(undefined, undefined);

      // Act
      const result = (await captureLoadFn()({})) as { data: unknown[]; totalCount: number };

      // Assert — p0 appears only once; 501 unique items total
      expect(result.totalCount).toBe(501);
    });
  });

  // ─── setBomGroupColumns ────────────────────────────────────────────────────────

  describe('setBomGroupColumns', () => {
    it('should include bomgroupfields in subsequent HTTP params after setBomGroupColumns is called', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);
      subject.setBomGroupColumns(['productName', 'domain', 'size']);

      // Act — capture the load fn from the initial getDataSource call
      const load = captureLoadFn();
      await load({});

      // Assert — last HTTP call includes the mapped Corsa field names
      const params = httpClientMock.get.mock.calls[httpClientMock.get.mock.calls.length - 1][1].params;
      expect(params.bomgroupfields).toBe('productname,domain,size');
    });

    it('should map camelCase DX field names to lowercase Corsa field names', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);
      subject.setBomGroupColumns(['productName', 'partType']);

      // Act
      await captureLoadFn()({});

      // Assert
      const params = httpClientMock.get.mock.calls[httpClientMock.get.mock.calls.length - 1][1].params;
      expect(params.bomgroupfields).toBe('productname,parttype');
    });

    it('should silently ignore unknown DX field names', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);
      subject.setBomGroupColumns(['productName', 'unknownField']);

      // Act
      await captureLoadFn()({});

      // Assert — only the known field is included
      const params = httpClientMock.get.mock.calls[httpClientMock.get.mock.calls.length - 1][1].params;
      expect(params.bomgroupfields).toBe('productname');
    });

    it('should not include bomgroupfields when all provided fields are unknown', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);
      subject.setBomGroupColumns(['unknownField']);

      // Act
      await captureLoadFn()({});

      // Assert — activeBomGroupFields reset to null; param omitted
      const params = httpClientMock.get.mock.calls[httpClientMock.get.mock.calls.length - 1][1].params;
      expect(params).not.toHaveProperty('bomgroupfields');
    });

    it('should not include bomgroupfields when called with an empty array', async () => {
      // Arrange
      httpClientMock.get.mockReturnValue(of({ data: [], totalCount: 0 }));
      subject.getDataSource(undefined, undefined);
      subject.setBomGroupColumns([]);

      // Act
      await captureLoadFn()({});

      // Assert
      const params = httpClientMock.get.mock.calls[httpClientMock.get.mock.calls.length - 1][1].params;
      expect(params).not.toHaveProperty('bomgroupfields');
    });

    it('should invalidate the flat BOM cache when called', async () => {
      // Arrange — populate cache on first load
      httpClientMock.get
        .mockReturnValueOnce(of({ data: [makePart({ id: 'p1' })], totalCount: 1 }))
        .mockReturnValueOnce(of({ data: [makePart({ id: 'p2' })], totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      const load = captureLoadFn();
      await load({}); // populates cache with p1

      // Act — change group columns; next skip:0 load must hit the network (cache cleared)
      subject.setBomGroupColumns(['productName']);
      const result = (await load({ skip: 0 } as unknown as LoadOptions)) as { data: Array<{ id: string }> };

      // Assert — network was called again; fresh data returned
      expect(httpClientMock.get).toHaveBeenCalledTimes(2);
      expect(result.data[0].id).toBe('p2');
    });
  });
});

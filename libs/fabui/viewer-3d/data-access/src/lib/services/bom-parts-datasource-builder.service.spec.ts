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

jest.mock('@hcworkspace/fabui/shared/data-access', () => ({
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

const { API_SERVICE_BASE_URI } = require('@hcworkspace/fabui/shared/data-access') as {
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
    MockDataSourceCtor.mockImplementation((opts: unknown) => opts);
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

    it('should reset seenBomIds so a new data source does not carry over seen ids from the previous one', async () => {
      // Arrange — first data source seeds 'p1' in seenBomIds via a skip > 0 page load
      httpClientMock.get.mockReturnValue(of({ data: [makePart({ id: 'p1' })], totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      await captureLoadFn()({ skip: 20 } as unknown as LoadOptions);

      // Act — new call to getDataSource resets seenBomIds
      httpClientMock.get.mockReturnValue(of({ data: [makePart({ id: 'p1' })], totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      const load2 = (MockCustomStoreCtor.mock.calls[1][0] as { load: (opts: LoadOptions) => Promise<unknown> }).load;
      const result = (await load2({ skip: 20 } as unknown as LoadOptions)) as { data: Array<{ id: string }> };

      // Assert — p1 is not filtered because seenBomIds was cleared on getDataSource()
      expect(result.data).toHaveLength(1);
      expect(result.data[0].id).toBe('p1');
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

  // ─── load callback — cross-page deduplication ────────────────────────────────

  describe('load callback — cross-page deduplication', () => {
    it('should filter out flat items with ids already seen on a previous page', async () => {
      // Arrange — page 1 (skip: 0) populates seenBomIds with 'p1'
      httpClientMock.get
        .mockReturnValueOnce(of({ data: [makePart({ id: 'p1' })], totalCount: 2 }))
        .mockReturnValueOnce(of({ data: [makePart({ id: 'p1' }), makePart({ id: 'p2' })], totalCount: 2 }));
      subject.getDataSource(undefined, undefined);
      const load = captureLoadFn();

      // Act
      await load({ skip: 0 } as unknown as LoadOptions);
      const page2 = (await load({ skip: 1 } as unknown as LoadOptions)) as { data: Array<{ id: string }> };

      // Assert — p1 is filtered on page 2 since it was already seen on page 1
      expect(page2.data.map((p) => p.id)).toEqual(['p2']);
    });

    it('should reset the seen-id set and include all items when skip is 0', async () => {
      // Arrange — seed seenBomIds with 'p1' via a skip > 0 load, then reload from skip 0
      httpClientMock.get
        .mockReturnValueOnce(of({ data: [makePart({ id: 'p1' })], totalCount: 2 }))
        .mockReturnValueOnce(of({ data: [makePart({ id: 'p1' }), makePart({ id: 'p2' })], totalCount: 2 }));
      subject.getDataSource(undefined, undefined);
      const load = captureLoadFn();

      // Act
      await load({ skip: 1 } as unknown as LoadOptions);
      const freshLoad = (await load({ skip: 0 } as unknown as LoadOptions)) as {
        data: Array<{ id: string }>;
      };

      // Assert — both items present because seenBomIds was reset on skip: 0
      expect(freshLoad.data.map((p) => p.id)).toEqual(['p1', 'p2']);
    });

    it('should reset the seen-id set when skip is undefined', async () => {
      // Arrange
      httpClientMock.get
        .mockReturnValueOnce(of({ data: [makePart({ id: 'p1' })], totalCount: 1 }))
        .mockReturnValueOnce(of({ data: [makePart({ id: 'p1' })], totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      const load = captureLoadFn();

      // Act — seed with skip: 1, then load without skip (undefined = falsy)
      await load({ skip: 1 } as unknown as LoadOptions);
      const freshLoad = (await load({} as unknown as LoadOptions)) as { data: Array<{ id: string }> };

      // Assert — p1 not filtered because seenBomIds was reset
      expect(freshLoad.data.map((p) => p.id)).toEqual(['p1']);
    });

    it('should not apply cross-page deduplication to grouped response items', async () => {
      // Arrange
      const grouped = [{ key: 'Mechanical', items: null }];
      httpClientMock.get.mockReturnValue(of({ data: grouped, totalCount: 1 }));
      subject.getDataSource(undefined, undefined);
      const load = captureLoadFn();
      const groupedLoadOptions = { group: [{ selector: 'domain' }] } as unknown as LoadOptions;

      // Act — two consecutive grouped loads; dedup must not filter group rows
      await load(groupedLoadOptions);
      const result = (await load(groupedLoadOptions)) as { data: unknown[] };

      // Assert
      expect(result.data).toHaveLength(1);
    });
  });
});

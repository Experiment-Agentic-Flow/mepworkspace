import { TestBed } from '@angular/core/testing';
import { TrimbleLibrarySearchConfig } from './trimble-library-search-config';
import { TrimbleLibrarySearchAdapter } from '@hcworkspace/shared/estimating/content-provider/trimble-library/data-access';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { MockService } from 'ng-mocks';
import { signal } from '@angular/core';

describe('TrimbleLibrarySearchConfig', () => {
  let localStorage: { getItem: jest.Mock; setItem: jest.Mock };
  let mockColumns: MEPColumnOptions[];
  let searchAdapter: TrimbleLibrarySearchAdapter;
  let authenticateApi: AuthenticateApi;

  beforeEach(() => {
    localStorage = {
      getItem: jest.fn().mockImplementation(() => {
        return JSON.stringify('library-content-search-grid-user-state-user_123');
      }),
      setItem: jest.fn(),
    };
    Object.defineProperty(window, 'localStorage', {
      value: localStorage,
      writable: true,
    });

    searchAdapter = MockService(TrimbleLibrarySearchAdapter);

    mockColumns = [{ dataField: 'testField', caption: 'Test Field' }];

    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal(null);
      },
    });

    TestBed.configureTestingModule({
      imports: [],
      providers: [
        {
          provide: TrimbleLibrarySearchConfig,
          useFactory: () =>
            new TrimbleLibrarySearchConfig(
              'testProviderKey',
              'testProviderName',
              searchAdapter,
              mockColumns,
              '$',
              authenticateApi
            ),
        },
        { provide: AuthenticateApi, useValue: authenticateApi },
      ],
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(TrimbleLibrarySearchConfig).toBeTruthy();
  });

  describe('stateStoring', () => {
    it('should have state storing configured', () => {
      let searchConfig = TestBed.inject(TrimbleLibrarySearchConfig);

      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;

      expect(gridOptions.stateStoring.enabled).toBeTruthy();
      expect(gridOptions.stateStoring.type).toEqual('custom');
      expect(gridOptions.stateStoring.customLoad).toBeDefined();
      expect(gridOptions.stateStoring.customSave).toBeDefined();
    });

    it('should load grid state from local storage', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      const spy = jest.spyOn(localStorage, 'getItem');

      let searchConfig = TestBed.inject(TrimbleLibrarySearchConfig);

      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;

      gridOptions.stateStoring.customLoad();

      expect(spy).toHaveBeenCalledWith('library-content-search-grid-user-state-user_123');
    });

    it('should handle null state', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));

      localStorage.getItem.mockImplementation(() => null);

      let searchConfig = TestBed.inject(TrimbleLibrarySearchConfig);
      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;

      const loadedState = gridOptions.stateStoring.customLoad();

      // Expect customLoad method can handle cases where the stored state is missing, without throwing errors
      expect(loadedState).toBeNull();
    });

    it('should remove pageIndex from loaded state', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));

      localStorage.getItem.mockImplementation(() => {
        return JSON.stringify({
          columns: [{ dataField: 'column1' }],
          selectedRowKeys: ['row1'],
          pageIndex: 2,
        });
      });

      let searchConfig = TestBed.inject(TrimbleLibrarySearchConfig);
      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;

      const loadedState = gridOptions.stateStoring.customLoad();

      expect(loadedState).toBeDefined();
      expect(loadedState.columns).toBeDefined();
      expect(loadedState.selectedRowKeys).toBeDefined();
      expect(loadedState.pageIndex).toBeUndefined();
    });

    it('should remove pageSize from loaded state', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));

      localStorage.getItem.mockImplementation(() => {
        return JSON.stringify({
          columns: [{ dataField: 'column1' }],
          selectedRowKeys: ['row1'],
          pageSize: 30,
        });
      });

      let searchConfig = TestBed.inject(TrimbleLibrarySearchConfig);
      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;

      const loadedState = gridOptions.stateStoring.customLoad();

      expect(loadedState).toBeDefined();
      expect(loadedState.columns).toBeDefined();
      expect(loadedState.selectedRowKeys).toBeDefined();
      expect(loadedState.pageSize).toBeUndefined();
    });

    it('should call local storage for saving grid state with specific key and empty selected row keys', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      const spy = jest.spyOn(localStorage, 'setItem');

      let searchConfig = TestBed.inject(TrimbleLibrarySearchConfig);

      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;

      const gridState = { columns: [{ dataField: 'column1' }], selectedRowKeys: ['row1', 'row2'] };
      gridOptions.stateStoring.customSave(gridState);

      expect(spy).toHaveBeenCalledWith(
        'library-content-search-grid-user-state-user_123',
        JSON.stringify({ columns: [{ dataField: 'column1' }], selectedRowKeys: [] })
      );
    });
  });
});

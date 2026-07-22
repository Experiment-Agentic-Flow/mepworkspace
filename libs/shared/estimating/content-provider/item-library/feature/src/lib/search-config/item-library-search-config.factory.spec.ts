import { TestBed } from '@angular/core/testing';
import { ITEM_LIBRARY_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/item-library/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ItemLibrarySearchConfigFactory } from './item-library-search-config.factory';
import {
  ListManagementSearchAdapter,
  ListManagementSearchAdapterFactory,
} from '@hcworkspace/shared/content/list-management/data-access';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { amberCellNotificationOption } from '@hcworkspace/shared/user-interface/mep-grid';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Region } from '@hcworkspace/data-models/estimate-models';

describe('ItemLibrarySearchConfigFactory', () => {
  const expectedAdapter = new ListManagementSearchAdapter(undefined, undefined, undefined, undefined);
  const expectedColumns = [{ dataField: 'column-a', caption: '' }];
  let featureFlagsApi: FeatureFlagsApi;
  let authenticateApi: AuthenticateApi;
  let localStorage: { getItem: jest.Mock; setItem: jest.Mock };

  featureFlagsApi = MockService(FeatureFlagsApi);
  featureFlagsApi.getFlagStatus = () => signal(false);

  authenticateApi = MockService(AuthenticateApi, {
    get userId() {
      return signal(null);
    },
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    localStorage = {
      getItem: jest.fn().mockImplementation(() => {
        return JSON.stringify('favorite-lists-content-search-grid-user-state-user_123');
      }),
      setItem: jest.fn(),
    };

    Object.defineProperty(window, 'localStorage', {
      value: localStorage,
      writable: true,
    });
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        ItemLibrarySearchConfigFactory,
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        {
          provide: ListManagementSearchAdapterFactory,
          useFactory: () =>
            MockService(ListManagementSearchAdapterFactory, {
              createAdapter: () => expectedAdapter,
            }),
        },
        {
          provide: ColumnFactory,
          useFactory: () =>
            MockService(ColumnFactory, {
              getColumns: () => of(expectedColumns),
            }),
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        {
          provide: RegionService,
          useFactory: () => MockService(RegionService),
        },
        {
          provide: AuthenticateApi,
          useValue: authenticateApi,
        },
      ],
    });
  });

  describe('Provider Details', () => {
    it(`should return configuration that includes a translated name for the provider`, () => {
      const expectedProviderName = 'itemLibrary';
      const transloco = TestBed.inject(TranslocoService);
      featureFlagsApi.getFlagStatus = () => signal(false);
      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of('')).mockReturnValue(of(expectedProviderName));

      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerName).toEqual(expectedProviderName);
    });

    it('should return configuration with the provider key', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerKey).toEqual(ITEM_LIBRARY_PROVIDER_KEY);
    });
  });

  describe('Search Adapter', () => {
    it(`should return configuration with the search adapter`, () => {
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.searchAdapter).toEqual(expectedAdapter);
    });
  });

  describe('Search Fields', () => {
    it(`should create search adapter with allowed search fields`, () => {
      const listManagementSearchAdapterFactory = TestBed.inject(ListManagementSearchAdapterFactory);
      jest.spyOn(listManagementSearchAdapterFactory, 'createAdapter');
      const columnFactory = TestBed.inject(ColumnFactory);
      jest
        .spyOn(columnFactory, 'getColumns')
        .mockReturnValue(of([{ dataField: 'column-a', caption: '', allowSearch: true }]));
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(listManagementSearchAdapterFactory.createAdapter).toHaveBeenCalledWith(
        ['Estimating:ItemLibrary'],
        [],
        ['column-a'],
        'orderKey'
      );
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of([{ dataField: 'column-a', caption: '' }]));

      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
      expect(columnFactory.getColumns).toHaveBeenCalled();
    });

    [
      { region: 'UK', expected: '£' },
      { region: 'US', expected: '$' },
      { region: 'CA', expected: '$' },
    ].forEach((testCase) => {
      it(`should set currency symbol ${testCase.expected} on data source when region is  ${testCase.region}`, () => {
        const regionService = TestBed.inject(RegionService);
        let searchConfig: ContentSearchProviderConfig;
        featureFlagsApi.getFlagStatus = () => signal(false);
        const subject = TestBed.inject(ItemLibrarySearchConfigFactory);

        jest.spyOn(regionService, 'getCurrencySymbolBasedOnRegion').mockReturnValue(testCase.expected);

        subject.getSearchConfig(testCase.region).subscribe((result) => (searchConfig = result));

        expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.currencySymbol).toEqual(
          testCase.expected
        );
      });
    });

    [
      { region: 'UK', expected: '£' },
      { region: 'US', expected: '$' },
      { region: 'CA', expected: '$' },
    ].forEach((testCase) => {
      it(`should set currency symbol ${testCase.expected} on data source when region is  ${testCase.region}`, () => {
        const regionService = TestBed.inject(RegionService);
        let searchConfig: ContentSearchProviderConfig;
        featureFlagsApi.getFlagStatus = () => signal(false);
        const subject = TestBed.inject(ItemLibrarySearchConfigFactory);

        jest.spyOn(regionService, 'getCurrencySymbolBasedOnRegion').mockReturnValue(testCase.expected);

        subject.getSearchConfig(testCase.region).subscribe((result) => (searchConfig = result));

        expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.currencySymbol).toEqual(
          testCase.expected
        );
      });
    });

    [
      { laborUnit: LaborUnits.TrimbleLabor },
      { laborUnit: LaborUnits.Labor2 },
      { laborUnit: LaborUnits.Labor3 },
    ].forEach((testCase) => {
      it(`should set that  getSearchConfig is called with labor ${testCase.laborUnit}`, () => {
        const columnFactory = TestBed.inject(ColumnFactory);
        let searchConfig: ContentSearchProviderConfig;
        featureFlagsApi.getFlagStatus = () => signal(true);
        const subject = TestBed.inject(ItemLibrarySearchConfigFactory);

        jest.spyOn(columnFactory, 'getColumns');

        subject.getSearchConfig('US', testCase.laborUnit).subscribe((result) => (searchConfig = result));

        expect(columnFactory.getColumns).toHaveBeenCalledWith(testCase.laborUnit);
      });
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
    subject.getSearchConfig().subscribe();

    expect(translateSubject.observed).toBeFalsy();
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
    subject.getSearchConfig().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });

  describe('Grid Options', () => {
    it('should return configuration with showCellNotification method', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of([{ dataField: 'column-a', caption: '' }]));

      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(
        searchConfig.components.resultsComponent.componentConfig.gridOptions.extensionMethods.showCellNotification
      ).toBeDefined();
    });

    it('should show an amber notification with tooltip when sanitized data exists for the current field', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.getFlagStatus = () => signal(true);
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of([{ dataField: 'column-a', caption: '' }]));

      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      var cellInfo = { data: { sanitizedProps: { propA: 'sanitized' } }, column: { dataField: 'propA' } };
      var notification =
        searchConfig.components.resultsComponent.componentConfig.gridOptions.extensionMethods.showCellNotification(
          cellInfo
        );

      expect(notification.visible).toBeTruthy();
      expect(notification.iconImageUrl).toEqual(amberCellNotificationOption().iconImageUrl);
      expect(notification.tooltip).toEqual('itemLibraryContentProvider.columns.sanitizedDataTooltip');
    });

    it('should NOT show an amber notification with tooltip when sanitized data does not exists for the current field', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.getFlagStatus = () => signal(true);
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of([{ dataField: 'column-a', caption: '' }]));

      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      var cellInfo = { data: { sanitizedProps: { propB: 'sanitized' } }, column: { dataField: 'propA' } };
      var notification =
        searchConfig.components.resultsComponent.componentConfig.gridOptions.extensionMethods.showCellNotification(
          cellInfo
        );

      expect(notification).toBeUndefined();
    });

    it('should NOT show an amber notification when sanitized data does not exist', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.getFlagStatus = () => signal(true);
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of([{ dataField: 'column-a', caption: '' }]));

      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      var cellInfo = { data: { sanitizedProps: null }, column: { dataField: 'propA' } };
      var notification =
        searchConfig.components.resultsComponent.componentConfig.gridOptions.extensionMethods.showCellNotification(
          cellInfo
        );

      expect(notification).toBeUndefined();
    });

    it('should NOT show an amber notification when the sanitized data has been cleared due to editing', () => {
      const featureFlagsApi = TestBed.inject(FeatureFlagsApi);
      featureFlagsApi.getFlagStatus = () => signal(true);
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of([{ dataField: 'column-a', caption: '' }]));

      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      var cellInfo = { data: { sanitizedProps: { propA: null } }, column: { dataField: 'propA' } };
      var notification =
        searchConfig.components.resultsComponent.componentConfig.gridOptions.extensionMethods.showCellNotification(
          cellInfo
        );

      expect(notification).toBeUndefined();
    });
  });

  describe('User Defined Order Configuration', () => {
    it('should create search adapter with order key when user defined order feature is enabled', () => {
      const listManagementSearchAdapterFactory = TestBed.inject(ListManagementSearchAdapterFactory);
      jest.spyOn(listManagementSearchAdapterFactory, 'createAdapter');
      featureFlagsApi.getFlagStatus = () => signal(true);
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      subject.getSearchConfig().subscribe();

      expect(listManagementSearchAdapterFactory.createAdapter).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        expect.anything(),
        'orderKey'
      );
    });
  });

  describe('stateStoring', () => {
    it('should have state storing configured', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);

      subject.getSearchConfig('NA' as Region).subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.enabled).toBeTruthy();
      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.type).toBe('custom');
      expect(
        searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customSave
      ).toBeDefined();
      expect(
        searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customLoad
      ).toBeDefined();
    });

    it('should load grid state from local storage', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      const spy = jest.spyOn(localStorage, 'getItem');

      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;

      subject.getSearchConfig('NA' as Region, LaborUnits.Labor2).subscribe((config) => (searchConfig = config));

      searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customLoad();

      expect(spy).toHaveBeenCalledWith('item-library-content-search-grid-laborUnit-Labor 2-user-state-user_123');
    });

    it('should call local storage for saving grid state with specific key and empty selected row keys', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      const spy = jest.spyOn(localStorage, 'setItem');

      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;

      subject.getSearchConfig('NA' as Region, LaborUnits.Labor2).subscribe((config) => (searchConfig = config));

      const gridState = { columns: [{ dataField: 'column1' }], selectedRowKeys: ['row1', 'row2'] };

      searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customSave(gridState);

      expect(spy).toHaveBeenCalledWith(
        'item-library-content-search-grid-laborUnit-Labor 2-user-state-user_123',
        JSON.stringify({ columns: [{ dataField: 'column1' }], selectedRowKeys: [] })
      );
    });

    it('should remove pageIndex from loaded state', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));

      const mockState = {
        columns: [{ dataField: 'column1' }],
        selectedRowKeys: ['row1'],
        pageIndex: 2,
      };

      localStorage.getItem.mockImplementation(() => {
        return JSON.stringify(mockState);
      });

      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;

      subject.getSearchConfig('NA' as Region, LaborUnits.Labor2).subscribe((config) => (searchConfig = config));

      const customLoadFn = searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customLoad;
      const loadedState = customLoadFn() as any;

      expect(localStorage.getItem).toHaveBeenCalledWith(
        'item-library-content-search-grid-laborUnit-Labor 2-user-state-user_123'
      );
      expect(loadedState).toBeDefined();
      expect(loadedState.columns).toBeDefined();
      expect(loadedState.selectedRowKeys).toBeDefined();
      expect(loadedState.pageIndex).toBeUndefined();
    });

    describe('deleteFilterValues', () => {
      describe('customSave', () => {
        it('should strip top-level filterValues and filterPanel from state before saving', () => {
          const spy = jest.spyOn(localStorage, 'setItem');
          const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
          let searchConfig: ContentSearchProviderConfig;

          subject.getSearchConfig().subscribe((config) => (searchConfig = config));

          const gridState = {
            columns: [{ dataField: 'column1' }],
            selectedRowKeys: [],
            filterValues: [['column1', '=', 'test']],
            filterPanel: { filterEnabled: true },
          };

          searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customSave(gridState);

          const saved = JSON.parse(spy.mock.calls[0][1] as string);
          expect(saved.filterValues).toBeUndefined();
          expect(saved.filterPanel).toBeUndefined();
        });

        it('should strip filterValue, filterValues, and selectedFilterOperation from columns before saving', () => {
          const spy = jest.spyOn(localStorage, 'setItem');
          const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
          let searchConfig: ContentSearchProviderConfig;

          subject.getSearchConfig().subscribe((config) => (searchConfig = config));

          const gridState = {
            columns: [
              {
                dataField: 'column1',
                visibleIndex: 0,
                visible: true,
                filterValue: 'test',
                filterValues: ['a', 'b'],
                selectedFilterOperation: 'contains',
              },
            ],
            selectedRowKeys: [],
          };

          searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customSave(gridState);

          const saved = JSON.parse(spy.mock.calls[0][1] as string);
          expect(saved.columns[0].filterValue).toBeUndefined();
          expect(saved.columns[0].filterValues).toBeUndefined();
          expect(saved.columns[0].selectedFilterOperation).toBeUndefined();
          expect(saved.columns[0].dataField).toEqual('column1');
          expect(saved.columns[0].visibleIndex).toEqual(0);
        });
      });

      describe('customLoad', () => {
        it('should strip top-level filterValues and filterPanel from loaded state', () => {
          localStorage.getItem.mockImplementation(() =>
            JSON.stringify({
              columns: [{ dataField: 'column1' }],
              filterValues: [['column1', '=', 'test']],
              filterPanel: { filterEnabled: true },
            })
          );

          const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
          let searchConfig: ContentSearchProviderConfig;

          subject.getSearchConfig().subscribe((config) => (searchConfig = config));

          const loadedState =
            searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customLoad() as any;

          expect(loadedState.filterValues).toBeUndefined();
          expect(loadedState.filterPanel).toBeUndefined();
        });

        it('should strip filterValue, filterValues, and selectedFilterOperation from columns in loaded state', () => {
          localStorage.getItem.mockImplementation(() =>
            JSON.stringify({
              columns: [
                {
                  dataField: 'column1',
                  visibleIndex: 0,
                  filterValue: 'foo',
                  filterValues: ['a'],
                  selectedFilterOperation: 'contains',
                },
              ],
            })
          );

          const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
          let searchConfig: ContentSearchProviderConfig;

          subject.getSearchConfig().subscribe((config) => (searchConfig = config));

          const loadedState =
            searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customLoad() as any;

          expect(loadedState.columns[0].filterValue).toBeUndefined();
          expect(loadedState.columns[0].filterValues).toBeUndefined();
          expect(loadedState.columns[0].selectedFilterOperation).toBeUndefined();
          expect(loadedState.columns[0].dataField).toEqual('column1');
          expect(loadedState.columns[0].visibleIndex).toEqual(0);
        });

        it('should remove pageSize from loaded state', () => {
          localStorage.getItem.mockImplementation(() =>
            JSON.stringify({
              columns: [{ dataField: 'column1' }],
              pageSize: 50,
            })
          );

          const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
          let searchConfig: ContentSearchProviderConfig;

          subject.getSearchConfig().subscribe((config) => (searchConfig = config));

          const loadedState =
            searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customLoad() as any;

          expect(loadedState.pageSize).toBeUndefined();
        });
      });
    });
  });
});

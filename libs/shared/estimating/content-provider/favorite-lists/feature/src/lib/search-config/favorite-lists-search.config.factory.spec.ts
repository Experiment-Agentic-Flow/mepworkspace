import { fakeAsync, TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { FavoriteListsSearchConfigFactory } from './favorite-lists-search-config.factory';
import {
  ListManagementSearchAdapter,
  ListManagementSearchAdapterFactory,
} from '@hcworkspace/shared/content/list-management/data-access';
import { FAVORITE_LISTS_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/favorite-lists/model';
import { StateService } from '../application-services/state.service';
import { Region } from '@hcworkspace/data-models/estimate-models';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

describe('FavoriteListsSearchConfigFactory', () => {
  let featureFlagsApi: FeatureFlagsApi;
  let authenticateApi: AuthenticateApi;
  let localStorage: {getItem: jest.Mock; setItem: jest.Mock};

  beforeEach(() => {
    jest.resetAllMocks();

    const stateService = MockService(StateService, { isUKLicense$: of(false) });

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: () => signal(false),
    });

    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal(null);
      },
    });

    localStorage = {
      getItem: jest.fn().mockImplementation(() => {
        return JSON.stringify('favorite-lists-content-search-grid-user-state-user_123');
      }),
      setItem: jest.fn()
    };

     Object.defineProperty(window, 'localStorage', {
      value: localStorage,
      writable: true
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
        FavoriteListsSearchConfigFactory,
        {
          provide: ListManagementSearchAdapterFactory,
          useFactory: () => MockService(ListManagementSearchAdapterFactory),
        },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        { provide: StateService, useFactory: () => stateService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: AuthenticateApi, useValue: authenticateApi },
      ],
    });
  });

  describe('Provider Details', () => {
    it(`should return configuration that includes a translated name for the provider`, () => {
      const expectedProviderName = 'favorites';
      const validTranslationKey = `providerName`;
      const transloco = TestBed.inject(TranslocoService);

      jest
        .spyOn(transloco, 'selectTranslate')
        .mockImplementation((key) => (key == validTranslationKey ? of(expectedProviderName) : of('')));

      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;

      // Act
      subject.getSearchConfig('NA' as Region).subscribe((result) => (searchConfig = result));

      // Assert
      expect(searchConfig.providerName).toEqual(expectedProviderName);
    });

    it(`should return configuration with the provider key`, () => {
      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;

      // Act
      subject.getSearchConfig('NA' as Region).subscribe((result) => (searchConfig = result));

      // Assert
      expect(searchConfig.providerKey).toEqual(FAVORITE_LISTS_PROVIDER_KEY);
    });

    it(`should return configuration with the search adapter for Favorites`, () => {
      const searchAdapter = {} as ListManagementSearchAdapter;
      const listManagementSearchAdapterFactory = TestBed.inject(ListManagementSearchAdapterFactory);

      const createAdapterSpy = jest
        .spyOn(listManagementSearchAdapterFactory, 'createAdapter')
        .mockReturnValue(searchAdapter);

      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;

      // Act
      subject.getSearchConfig('NA' as Region).subscribe((result) => (searchConfig = result));

      // Assert
      expect(createAdapterSpy).toHaveBeenCalledWith(['Estimating:Favorites', 'NA'], [], undefined, "orderKey");
      expect(searchConfig.searchAdapter).toEqual(searchAdapter);
    });

    it(`should return configuration with the search adapter for Favorites and source filters`, () => {
      const sourceFilters = ['source1', 'source2'];
      const searchAdapter = {} as ListManagementSearchAdapter;
      const listManagementSearchAdapterFactory = TestBed.inject(ListManagementSearchAdapterFactory);

      const createAdapterSpy = jest
        .spyOn(listManagementSearchAdapterFactory, 'createAdapter')
        .mockReturnValue(searchAdapter);

      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;

      // Act
      subject.getSearchConfig('NA' as Region, sourceFilters).subscribe((result) => (searchConfig = result));

      // Assert
      expect(createAdapterSpy).toHaveBeenCalledWith(['Estimating:Favorites', 'NA'], sourceFilters, undefined, "orderKey");
      expect(searchConfig.searchAdapter).toEqual(searchAdapter);
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);

      // Act
      subject.getSearchConfig('NA' as Region).subscribe((result) => (searchConfig = result));

      // Assert
      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });
  });

  describe('Begin Your Search Configuration', () => {
    it('should assign begin your search title configuration for result component', () => {
      const beginYourSearchTextTitle = 'beginYourSearchTextTitle';
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));
      const transloco = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(beginYourSearchTextTitle));
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);

      // Act
      subject.getSearchConfig('NA' as Region).subscribe((result) => (searchConfig = result));

      // Assert
      expect(translocoSpy).toHaveBeenCalledWith('beginYourSearchTextTitle', expect.anything(), expect.anything());
      expect(searchConfig.components.resultsComponent.componentConfig.beginYourSearchTextTitle).toEqual(
        beginYourSearchTextTitle
      );
    });

    it('should assign begin your search message configuration for result component', () => {
      const beginYourSearchTextMessage = 'beginYourSearchTextMessage';
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));
      const transloco = TestBed.inject(TranslocoService);
      const translocoSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(beginYourSearchTextMessage));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);

      // Act
      subject.getSearchConfig('NA' as Region).subscribe((result) => (searchConfig = result));

      // Assert
      expect(translocoSpy).toHaveBeenCalledWith('beginYourSearchTextMessage', expect.anything(), expect.anything());
      expect(searchConfig.components.resultsComponent.componentConfig.beginYourSearchTextMessage).toEqual(
        beginYourSearchTextMessage
      );
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    // Act
    const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
    subject.getSearchConfig('NA' as Region).subscribe();

    // Assert
    expect(translateSubject.observed).toBeFalse();
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);
    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));
    const subject = TestBed.inject(FavoriteListsSearchConfigFactory);

    // Act
    subject.getSearchConfig('NA' as Region).subscribe();

    // Assert
    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });

  describe('User Defined Order Configuration', () => {
    it('should create search adapter with order key when user defined order feature is enabled', () => {
      const listManagementSearchAdapterFactory = TestBed.inject(ListManagementSearchAdapterFactory);
      jest.spyOn(listManagementSearchAdapterFactory, 'createAdapter');
      featureFlagsApi.getFlagStatus = () => signal(true);
      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
      subject.getSearchConfig('NA' as Region).subscribe();

      expect(listManagementSearchAdapterFactory.createAdapter).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        undefined,
        'orderKey'
      );
    });
  });

  describe('stateStoring', () => {
    it('should have state storing configured', fakeAsync(() => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);

      subject.getSearchConfig('NA' as Region).subscribe((result) => (
        searchConfig = result
      ));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.enabled).toBeTruthy();
      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.type).toBe('custom');
      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customSave).toBeDefined();
      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customLoad).toBeDefined();
    }));

    it('should load grid state from local storage', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      const spy = jest.spyOn(localStorage, 'getItem');

      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      
      subject.getSearchConfig('NA' as Region).subscribe((config) => (searchConfig = config));

      searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customLoad();

      expect(spy).toHaveBeenCalledWith('favorite-lists-content-search-grid-user-state-user_123');
    });

     it('should call local storage for saving grid state with specific key and empty selected row keys', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      const spy = jest.spyOn(localStorage, 'setItem');

      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      
      subject.getSearchConfig('NA' as Region).subscribe((config) => (searchConfig = config));      
      
      const gridState = { columns: [{ dataField: 'column1' }], selectedRowKeys: ['row1', 'row2'] };

      searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customSave(gridState);

      expect(spy).toHaveBeenCalledWith(
        'favorite-lists-content-search-grid-user-state-user_123',
        JSON.stringify({ columns: [{ dataField: 'column1' }], selectedRowKeys: [] })
      );
    });

    it('should remove pageIndex from loaded state', () => {
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));

      const mockState = {
        columns: [{ dataField: 'column1' }],
        selectedRowKeys: ['row1'],
        pageIndex: 2
      };

      localStorage.getItem.mockImplementation(() => {
        return JSON.stringify(mockState);
      });

      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      
      subject.getSearchConfig('NA' as Region).subscribe((config) => (searchConfig = config));

      const customLoadFn = searchConfig.components.resultsComponent.componentConfig.gridOptions.stateStoring.customLoad;
      const loadedState = customLoadFn() as any;
      
      expect(localStorage.getItem).toHaveBeenCalledWith('favorite-lists-content-search-grid-user-state-user_123');
      expect(loadedState).toBeDefined();
      expect(loadedState.columns).toBeDefined();
      expect(loadedState.selectedRowKeys).toBeDefined();
      expect(loadedState.pageIndex).toBeUndefined();
    });
  });
});

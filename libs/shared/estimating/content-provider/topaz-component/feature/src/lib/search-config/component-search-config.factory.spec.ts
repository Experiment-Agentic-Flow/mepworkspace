import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  DiscoverySearchAdapter,
  DiscoverySearchAdapterFactory,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { TopazComponentProvider } from '../../../../model/src/lib/topaz-component-source.enum';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { ComponentSearchConfigFactory } from './component-search-config.factory';
import { ResultFilterFactory } from './result-filters/results-filter.factory';
import { SourceFilterFactory } from './source-filters/source-filter.factory';
import { LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { RegionService } from '@hcworkspace/shared/utilities/region';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { signal } from '@angular/core';

describe('ComponentSearchConfigFactory', () => {
  let authenticateApi: AuthenticateApi;
  let estimatesApi: EstimatesApi;

  beforeEach(() => {
    jest.clearAllMocks();
    const scopes = [];
    const searchAdapterFactory = MockService(DiscoverySearchAdapterFactory);
    const columnFactory = MockService(ColumnFactory, {
      getColumns: () => of([{ dataField: 'column-a', caption: '' }]),
    });
    const resultFilterFactory = MockService(ResultFilterFactory, {
      getFilterCategories: () => of({} as any),
    });
    const sourceFilterFactory = MockService(SourceFilterFactory, {
      getFilters: () => [],
    });

    const regionService = MockService(RegionService);

    authenticateApi = MockService(AuthenticateApi, {
      get userId() {
        return signal(null);
      },
    });

    estimatesApi = MockService(EstimatesApi, {
      get selectedEstimateId() {
        return signal(null);
      },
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
        ComponentSearchConfigFactory,
        { provide: ColumnFactory, useFactory: () => columnFactory },
        { provide: ResultFilterFactory, useFactory: () => resultFilterFactory },
        { provide: SourceFilterFactory, useFactory: () => sourceFilterFactory },
        { provide: DiscoverySearchAdapterFactory, useFactory: () => searchAdapterFactory },
        { provide: RegionService, useFactory: () => regionService },
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: AuthenticateApi, useFactory: () => authenticateApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
      ],
    });
  });

  describe('Search Adapter', () => {
    describe('Result Filter Categories', () => {
      [
        {
          provider: TopazComponentProvider.ElectricalNA,
          expectedFilters: [{ filterProperty: 'filter-a', filterHeading: 'heading-a' }],
          laborUnits: LaborUnits.TrimbleLabor,
        },
        {
          provider: TopazComponentProvider.ElectricalUK,
          expectedFilters: [{ filterProperty: 'filter-b', filterHeading: 'heading-b' }],
          laborUnits: LaborUnits.MCAALabor,
        },
        {
          provider: TopazComponentProvider.MechanicalUK,
          expectedFilters: [{ filterProperty: 'filter-c', filterHeading: 'heading-c' }],
          laborUnits: LaborUnits.NECANormal,
        },
      ].forEach((testCase) => {
        it(`should return configuration with an adapter configured with result filters for provider: ${testCase.provider}`, () => {
          const expectedAdapter = new DiscoverySearchAdapter(
            undefined,
            undefined,
            [],
            testCase.expectedFilters,
            testCase.laborUnits
          );

          const searchAdapterFactory = TestBed.inject(DiscoverySearchAdapterFactory);
          jest
            .spyOn(searchAdapterFactory, 'createAdapter')
            .mockImplementation(() => [expect.anything(), testCase.expectedFilters, testCase.laborUnits] as any)
            .mockReturnValue(expectedAdapter);

          const resultFilterFactory = TestBed.inject(ResultFilterFactory);
          jest
            .spyOn(resultFilterFactory, 'getFilterCategories')
            .mockImplementation(() => testCase.provider as any)
            .mockReturnValue(of(testCase.expectedFilters));

          const subject = TestBed.inject(ComponentSearchConfigFactory);
          let searchConfig: ContentSearchProviderConfig;
          subject
            .getSearchConfig(testCase.provider, testCase.laborUnits)
            .subscribe((result) => (searchConfig = result));

          expect(searchConfig.searchAdapter).toEqual(expectedAdapter);
        });
      });
    });

    describe('Source Filter Categories', () => {
      [
        {
          provider: TopazComponentProvider.ElectricalNA,
          expectedFilters: [{ property: 'filter-property-a', values: ['property-value-a'] }],
          laborUnits: LaborUnits.NECADifficult,
        },
        {
          provider: TopazComponentProvider.ElectricalUK,
          expectedFilters: [{ property: 'filter-property-b', values: ['property-value-b'] }],
          laborUnits: LaborUnits.NECAVeryDifficult,
        },
        {
          provider: TopazComponentProvider.MechanicalUK,
          expectedFilters: [{ property: 'filter-property-c', values: ['property-value-c'] }],
          laborUnits: LaborUnits.NECANormal,
        },
      ].forEach((testCase) => {
        it(`should return configuration with an adapter configured with source filters for provider: ${testCase.provider}`, () => {
          const expectedAdapter = new DiscoverySearchAdapter(
            undefined,
            undefined,
            testCase.expectedFilters,
            [],
            testCase.laborUnits
          );

          const searchAdapterFactory = TestBed.inject(DiscoverySearchAdapterFactory);
          jest
            .spyOn(searchAdapterFactory, 'createAdapter')
            .mockImplementation(() => [testCase.expectedFilters, expect.anything(), testCase.laborUnits] as any)
            .mockReturnValue(expectedAdapter);

          const sourceFilterFactory = TestBed.inject(SourceFilterFactory);
          jest
            .spyOn(sourceFilterFactory, 'getFilters')
            .mockImplementation(() => testCase.provider as any)
            .mockReturnValue(testCase.expectedFilters);

          const subject = TestBed.inject(ComponentSearchConfigFactory);
          let searchConfig: ContentSearchProviderConfig;
          subject
            .getSearchConfig(testCase.provider, testCase.laborUnits)
            .subscribe((result) => (searchConfig = result));

          expect(searchConfig.searchAdapter).toEqual(expectedAdapter);
        });
      });
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ComponentSearchConfigFactory);
      subject
        .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
        .subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });

    [
      { region: 'UK', expected: '£' },
      { region: 'US', expected: '$' },
      { region: 'CA', expected: '$' },
    ].forEach((testCase) => {
      it(`should set currency symbol ${testCase.expected} on data source when region is  ${testCase.region}`, () => {
        const expectedColumns = [{ dataField: 'column-a', caption: '' }];

        const columnFactory = TestBed.inject(ColumnFactory);
        jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));

        const regionService = TestBed.inject(RegionService);
        jest.spyOn(regionService, 'getCurrencySymbolBasedOnRegion').mockReturnValue(testCase.expected);

        let searchConfig: ContentSearchProviderConfig;
        const subject = TestBed.inject(ComponentSearchConfigFactory);
        subject
          .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor, testCase.region)
          .subscribe((result) => (searchConfig = result));

        expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.currencySymbol).toEqual(
          testCase.expected
        );
      });
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ComponentSearchConfigFactory);
    subject.getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor).subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

    const subject = TestBed.inject(ComponentSearchConfigFactory);
    subject.getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
  });

  describe('stateStoring', () => {
    it('should have state storing configured', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ComponentSearchConfigFactory);
      subject
        .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
        .subscribe((result) => (searchConfig = result));

      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;

      expect(gridOptions.stateStoring.enabled).toBeTruthy();
      expect(gridOptions.stateStoring.type).toEqual('custom');
      expect(gridOptions.stateStoring.customLoad).toBeDefined();
      expect(gridOptions.stateStoring.customSave).toBeDefined();
    });

    it('should load grid state from local storage', () => {
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('estimate_123'));
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      const _localStorage = Object.getPrototypeOf(localStorage);
      const spy = jest.spyOn(_localStorage, 'getItem');

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ComponentSearchConfigFactory);
      subject
      .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
      .subscribe((result) => (searchConfig = result));

      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;
      
      gridOptions.stateStoring.customLoad();

      expect(spy).toHaveBeenCalledWith('topaz-content-search-grid-user-state-user_123-estimateId-estimate_123');
    });

    it('should call local storage for saving grid state with specific key and empty selected row keys', () => {
      jest.spyOn(estimatesApi, 'selectedEstimateId').mockImplementation(signal('estimate_123'));
      jest.spyOn(authenticateApi, 'userId').mockImplementation(signal('user_123'));
      const _localStorage = Object.getPrototypeOf(localStorage);
      const spy = jest.spyOn(_localStorage, 'setItem');

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ComponentSearchConfigFactory);
      subject
      .getSearchConfig(TopazComponentProvider.ElectricalNA, LaborUnits.TrimbleLabor)
      .subscribe((result) => (searchConfig = result));
      
      const gridOptions = searchConfig.components.resultsComponent.componentConfig.gridOptions;
      
      const gridState = { columns: [{ dataField: 'column1' }], selectedRowKeys: ['row1', 'row2'] };
      gridOptions.stateStoring.customSave(gridState);

      expect(spy).toHaveBeenCalledWith(
        'topaz-content-search-grid-user-state-user_123-estimateId-estimate_123',
        JSON.stringify({ columns: [{ dataField: 'column1' }], selectedRowKeys: [] })
      );
    });
  });
});

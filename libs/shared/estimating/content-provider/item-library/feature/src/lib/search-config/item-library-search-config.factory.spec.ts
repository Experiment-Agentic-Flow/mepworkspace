import { TestBed } from '@angular/core/testing';
import { ITEM_LIBRARY_PROVIDER_KEY } from '@hcworkspace/shared/estimating/content-provider/item-library/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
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
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, LaborUnits } from '@hcworkspace/shared/estimating/estimates/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('ItemLibrarySearchConfigFactory', () => {
  const expectedAdapter = new ListManagementSearchAdapter(undefined, undefined, undefined, undefined);
  const expectedColumns = [{ dataField: 'column-a', caption: '' }];
  let featureFlagsApi : FeatureFlagsApi ;

  featureFlagsApi  = MockService(FeatureFlagsApi );
  featureFlagsApi .getFeatureFlagStatus = () => of(false);

  beforeEach(() => {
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
        { provide: FeatureFlagsApi , useValue: featureFlagsApi  },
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
      ],
    });
  });

  describe('Provider Details', () => {
    it(`should return configuration that includes a translated name for the provider`, () => {
      const expectedProviderName = 'itemLibrary';
      const transloco = TestBed.inject(TranslocoService);
      featureFlagsApi .getFeatureFlagStatus = () => of(false);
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
        ['column-a']
      );
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns - featureFlagMultipleLaborColumns is false', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(
        of([{ dataField: 'column-a', caption: '' }])
      );

      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
      expect(columnFactory.getColumns).toHaveBeenCalledWith(LaborUnits.TrimbleLabor);
    });

    it('should return configuration with the supported columns - featureFlagMultipleLaborColumns is true', () => {
      let searchConfig: ContentSearchProviderConfig;
      featureFlagsApi .getFeatureFlagStatus = () => of(true);
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      const columnFactory = TestBed.inject(ColumnFactory);
      jest.spyOn(columnFactory, 'getColumns').mockReturnValue(
        of([{ dataField: 'column-a', caption: '' }])
      );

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
        featureFlagsApi .getFeatureFlagStatus = () => of(false);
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
        featureFlagsApi .getFeatureFlagStatus = () => of(false);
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
        featureFlagsApi .getFeatureFlagStatus = () => of(true);
        const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
        
        jest.spyOn(columnFactory, "getColumns");

        subject.getSearchConfig("US", testCase.laborUnit).subscribe((result) => (searchConfig = result));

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
});
import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  DiscoverySearchAdapter,
  DiscoverySearchAdapterFactory,
} from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_CONFIG,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import {SxuiColumnFactory} from "../columns/column.factory";
import {
  ResultFilterFactory
} from "../../../../../../../shared/estimating/content-provider/topaz-component/feature/src/lib/search-config/result-filters/results-filter.factory";
import {
  SourceFilterFactory
} from "../../../../../../../shared/estimating/content-provider/topaz-component/feature/src/lib/search-config/source-filters/source-filter.factory";
import {SxSearchConfigFactoryAdapter} from "./sxui-search-config.adapter";
import {TopazComponentProvider} from "@hcworkspace/shared/estimating/content-provider/topaz-component/model";
import {featureScopeName} from "../../transloco.scope";


describe('SxuiSearchConfigFactoryAdapter', () => {
  beforeEach(() => {
    const scopes = [];
    const searchAdapterFactory = MockService(DiscoverySearchAdapterFactory);
    const columnFactory = MockService(SxuiColumnFactory, {
      getColumns: () => of([{ dataField: 'column-a', caption: '' }]),
    });
    const resultFilterFactory = MockService(ResultFilterFactory, {
      getFilterCategories: () => of({} as any),
    });
    const sourceFilterFactory = MockService(SourceFilterFactory, {
      getFilters: () => [],
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        SxSearchConfigFactoryAdapter,
        { provide: SxuiColumnFactory, useFactory: () => columnFactory },
        { provide: ResultFilterFactory, useFactory: () => resultFilterFactory },
        { provide: SourceFilterFactory, useFactory: () => sourceFilterFactory },
        { provide: DiscoverySearchAdapterFactory, useFactory: () => searchAdapterFactory },
        { provide: TRANSLOCO_SCOPE, useFactory: () => scopes },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  xdescribe('Provider Details', () => {
    [
      {
        provider: TopazComponentProvider.ElectricalNA,
        expectedName: 'name-a',
      },
      {
        provider: TopazComponentProvider.ElectricalUK,
        expectedName: 'name-b',
      },
      {
        provider: TopazComponentProvider.MechanicalUK,
        expectedName: 'name-c',
      },
    ].forEach((testCase) => {
      it(`should return configuration that includes a translated name for the provider: ${testCase.provider} `, () => {
        const validTranslationKey = `providers.${testCase.provider}`;
        const transloco = TestBed.inject(TranslocoService);

        spyOn(transloco, 'selectTranslate')
          .withArgs(jasmine.anything(), jasmine.anything(), undefined)
          .and.returnValue(of(''))
          .withArgs(validTranslationKey, jasmine.anything(), undefined)
          .and.returnValue(of(testCase.expectedName));

        const subject = TestBed.inject(SxSearchConfigFactoryAdapter);
        let searchConfig: ContentSearchProviderConfig;
        subject.getSearchConfig(testCase.provider).subscribe((result) => (searchConfig = result));

        expect(searchConfig.providerName).toEqual(testCase.expectedName);
      });
    });

    it('should return configuration with the provider key for NA Electrical', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(SxSearchConfigFactoryAdapter);
      subject.getSearchConfig(TopazComponentProvider.ElectricalNA).subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerKey).toEqual('TopazComponent');
    });

    it('should return configuration with the provider key for UK Electrical', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(SxSearchConfigFactoryAdapter);
      subject.getSearchConfig(TopazComponentProvider.ElectricalUK).subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerKey).toEqual('TopazComponent');
    });
  });

  describe('Search Adapter', () => {
    describe('Result Filter Categories', () => {
      [
        {
          provider: TopazComponentProvider.ElectricalNA,
          expectedFilters: [{ filterProperty: 'filter-a', filterHeading: 'heading-a' }],
        },
        {
          provider: TopazComponentProvider.ElectricalUK,
          expectedFilters: [{ filterProperty: 'filter-b', filterHeading: 'heading-b' }],
        },
        {
          provider: TopazComponentProvider.MechanicalUK,
          expectedFilters: [{ filterProperty: 'filter-c', filterHeading: 'heading-c' }],
        },
      ].forEach((testCase) => {
        it(`should return configuration with an adapter configured with result filters for provider: ${testCase.provider}`, () => {
          const expectedAdapter = new DiscoverySearchAdapter(undefined, undefined, [], testCase.expectedFilters);

          const searchAdapterFactory = TestBed.inject(DiscoverySearchAdapterFactory);
          spyOn(searchAdapterFactory, 'createAdapter')
            .withArgs(jasmine.anything(), testCase.expectedFilters)
            .and.returnValue(expectedAdapter);

          const resultFilterFactory = TestBed.inject(ResultFilterFactory);
          spyOn(resultFilterFactory, 'getFilterCategories')
            .withArgs(testCase.provider)
            .and.returnValue(of(testCase.expectedFilters));

          const subject = TestBed.inject(SxSearchConfigFactoryAdapter);
          let searchConfig: ContentSearchProviderConfig;
          subject.getSearchConfig(testCase.provider).subscribe((result) => (searchConfig = result));

          expect(searchConfig.searchAdapter).toEqual(expectedAdapter);
        });
      });
    });

    describe('Source Filter Categories', () => {
      [
        {
          provider: TopazComponentProvider.ElectricalNA,
          expectedFilters: [{ property: 'filter-property-a', values: ['property-value-a'] }],
        },
        {
          provider: TopazComponentProvider.ElectricalUK,
          expectedFilters: [{ property: 'filter-property-b', values: ['property-value-b'] }],
        },
        {
          provider: TopazComponentProvider.MechanicalUK,
          expectedFilters: [{ property: 'filter-property-c', values: ['property-value-c'] }],
        },
      ].forEach((testCase) => {
        it(`should return configuration with an adapter configured with source filters for provider: ${testCase.provider}`, () => {
          const expectedAdapter = new DiscoverySearchAdapter(undefined, undefined, testCase.expectedFilters, []);

          const searchAdapterFactory = TestBed.inject(DiscoverySearchAdapterFactory);
          spyOn(searchAdapterFactory, 'createAdapter')
            .withArgs(testCase.expectedFilters, jasmine.anything())
            .and.returnValue(expectedAdapter);

          const sourceFilterFactory = TestBed.inject(SourceFilterFactory);
          spyOn(sourceFilterFactory, 'getFilters')
            .withArgs(testCase.provider)
            .and.returnValue(testCase.expectedFilters);

          const subject = TestBed.inject(SxSearchConfigFactoryAdapter);
          let searchConfig: ContentSearchProviderConfig;
          subject.getSearchConfig(testCase.provider).subscribe((result) => (searchConfig = result));

          expect(searchConfig.searchAdapter).toEqual(expectedAdapter);
        });
      });
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(SxuiColumnFactory);
      spyOn(columnFactory, 'getColumns').and.returnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(SxSearchConfigFactoryAdapter);
      subject.getSearchConfig(TopazComponentProvider.ElectricalNA).subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'selectTranslate').and.returnValue(translateSubject.asObservable());

    const subject = TestBed.inject(SxSearchConfigFactoryAdapter);
    subject.getSearchConfig(TopazComponentProvider.ElectricalNA).subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

    const subject = TestBed.inject(SxSearchConfigFactoryAdapter);
    subject.getSearchConfig(TopazComponentProvider.ElectricalNA).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith('providers.topazElectricalNA', {}, undefined);
  });
});

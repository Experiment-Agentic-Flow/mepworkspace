import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AssemblySearchAdapterFactory } from '@hcworkspace/shared/estimating/content/topaz/data-access';
import {
  TOPAZ_ASSEMBLIES_PROVIDER_KEY,
  TopazAssembliesProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, firstValueFrom, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { TopazAssembliesSearchConfigFactory } from './topaz-assemblies-search-config.factory';
import { AssemblyLibrarySearchAdapterFactory } from '@hcworkspace/shared/content/provider/assembly-library/assemblies/data-access';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { signal } from '@angular/core';
import { ContentFilterFactory } from './content-filters/content-filter.factory';
import { DetailsColumnsFactory } from './columns/details-columns/details-columns.factory';

describe('TopazAssembliesSearchConfigFactory', () => {
  let featureFlagsApi: FeatureFlagsApi;
  featureFlagsApi = MockService(FeatureFlagsApi);
  featureFlagsApi.getFlagStatus = () => signal(false);

  beforeEach(() => {
    jest.clearAllMocks();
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
        TopazAssembliesSearchConfigFactory,
        { provide: AssemblySearchAdapterFactory, useFactory: () => MockService(AssemblySearchAdapterFactory) },
        {
          provide: AssemblyLibrarySearchAdapterFactory,
          useFactory: () => MockService(AssemblyLibrarySearchAdapterFactory),
        },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
      ],
    });
  });

  describe('Provider Details', () => {
    [
      TopazAssembliesProvider.ElectricalNA,
      TopazAssembliesProvider.ElectricalUK,
      TopazAssembliesProvider.MechanicalUK,
    ].forEach((provider) => {
      it(`should return configuration that includes a translated name for the provider`, () => {
        const expectedProviderName = 'building-data';
        const validTranslationKey = `providerName`;
        const transloco = TestBed.inject(TranslocoService);

        jest.spyOn(transloco, 'selectTranslate').mockImplementation((arg) => {
          if (arg === validTranslationKey) {
            return of(expectedProviderName);
          }
          return of('');
        });
        const subject = TestBed.inject(TopazAssembliesSearchConfigFactory);
        let searchConfig: ContentSearchProviderConfig;
        subject.getSearchConfig(provider).subscribe((result) => (searchConfig = result));

        expect(searchConfig.providerName).toEqual(expectedProviderName);
      });
    });

    [
      TopazAssembliesProvider.ElectricalNA,
      TopazAssembliesProvider.ElectricalUK,
      TopazAssembliesProvider.MechanicalUK,
    ].forEach((provider) => {
      it('should return configuration with the provider key', () => {
        let searchConfig: ContentSearchProviderConfig;
        const subject = TestBed.inject(TopazAssembliesSearchConfigFactory);
        subject.getSearchConfig(provider).subscribe((result) => (searchConfig = result));

        expect(searchConfig.providerKey).toEqual(TOPAZ_ASSEMBLIES_PROVIDER_KEY);
      });
    });
  });

  [
    TopazAssembliesProvider.ElectricalNA,
    TopazAssembliesProvider.ElectricalUK,
    TopazAssembliesProvider.MechanicalUK,
  ].forEach((provider) => {
    describe('Search Adapter', () => {
      it(`should return configuration with the search adapter`, () => {
        const subject = TestBed.inject(TopazAssembliesSearchConfigFactory);
        let searchConfig: ContentSearchProviderConfig;
        subject.getSearchConfig(provider).subscribe((result) => (searchConfig = result));

        expect(searchConfig.providerKey).toEqual('Assemblies');
      });
    });
  });

  [
    TopazAssembliesProvider.ElectricalNA,
    TopazAssembliesProvider.ElectricalUK,
    TopazAssembliesProvider.MechanicalUK,
  ].forEach((provider) => {
    describe('Column Configuration', () => {
      it('should return configuration with the supported columns', () => {
        const expectedColumns = [{ dataField: 'column-a', caption: '' }];
        const columnFactory = TestBed.inject(ColumnFactory);
        jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));

        let searchConfig: ContentSearchProviderConfig;
        const subject = TestBed.inject(TopazAssembliesSearchConfigFactory);
        subject.getSearchConfig(provider).subscribe((result) => (searchConfig = result));

        expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
      });
    });
  });

  [
    TopazAssembliesProvider.ElectricalNA,
    TopazAssembliesProvider.ElectricalUK,
    TopazAssembliesProvider.MechanicalUK,
  ].forEach((provider) => {
    describe('Details Column Configuration', () => {
      it('should return configuration with the supported details columns', () => {
        const expectedColumns = [{ dataField: 'column-a', caption: '' }];
        const detailsColumnsFactory = TestBed.inject(DetailsColumnsFactory);
        jest.spyOn(detailsColumnsFactory, 'getColumns').mockReturnValue(of(expectedColumns));

        let searchConfig: ContentSearchProviderConfig;
        const subject = TestBed.inject(TopazAssembliesSearchConfigFactory);
        subject.getSearchConfig(provider).subscribe((result) => (searchConfig = result));

        expect(searchConfig.components.resultsComponent.componentConfig.detailsOptions.columns).toEqual(
          expectedColumns
        );
      });
    });
  });

  [
    TopazAssembliesProvider.ElectricalNA,
    TopazAssembliesProvider.ElectricalUK,
    TopazAssembliesProvider.MechanicalUK,
  ].forEach((provider) => {
    it(`should not leave any active translation subscriptions`, () => {
      const translateSubject = new BehaviorSubject('');
      const transloco = TestBed.inject(TranslocoService);
      jest.spyOn(transloco, 'selectTranslate').mockReturnValue(translateSubject.asObservable());

      const subject = TestBed.inject(TopazAssembliesSearchConfigFactory);
      subject.getSearchConfig(provider).subscribe();

      expect(translateSubject.observers.length).toBe(0);
    });
  });

  [
    TopazAssembliesProvider.ElectricalNA,
    TopazAssembliesProvider.ElectricalUK,
    TopazAssembliesProvider.MechanicalUK,
  ].forEach((provider) => {
    it(`should lazily load translations for the current feature scope`, () => {
      const expectedScope = { scope: featureScopeName };
      let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
      translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

      const transloco = TestBed.inject(TranslocoService);
      const selectTranslateSpy = jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of(''));

      const subject = TestBed.inject(TopazAssembliesSearchConfigFactory);
      subject.getSearchConfig(provider).subscribe();

      expect(selectTranslateSpy).toHaveBeenCalledWith(expect.anything(), expect.anything(), expectedScope);
    });
  });

  [
    TopazAssembliesProvider.ElectricalNA,
    TopazAssembliesProvider.ElectricalUK,
    TopazAssembliesProvider.MechanicalUK,
  ].forEach((provider) => {
    describe('Feature flag branch', () => {
      it('should use AssemblySearchAdapterFactory.createAdapter when migration flag is disabled', async () => {
        featureFlagsApi.getFlagStatus = () => signal(false);

        const transloco = TestBed.inject(TranslocoService);
        jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of('name'));

        const columnFactory = TestBed.inject(ColumnFactory);
        const expectedColumns = [{ dataField: 'column-a', caption: '' }];
        jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));

        const contentFilterFactory = TestBed.inject(ContentFilterFactory);
        contentFilterFactory.getFilters = jest.fn(() => [{ property: 'Continent', values: ['EMEA'] }]);

        const expectedAdapter = { kind: 'topaz-adapter' };
        const assemblySearchAdapterFactory = TestBed.inject(AssemblySearchAdapterFactory);
        jest.spyOn(assemblySearchAdapterFactory, 'createAdapter').mockReturnValue(<any>expectedAdapter);

        const assemblyLibrarySearchAdapterFactory = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
        assemblyLibrarySearchAdapterFactory.createTrimbleAssemblyAdapter = jest.fn();

        const subject = TestBed.inject(TopazAssembliesSearchConfigFactory);
        let cfg: ContentSearchProviderConfig | undefined;
        await firstValueFrom(subject.getSearchConfig(provider)).then((c) => (cfg = c));

        expect(assemblySearchAdapterFactory.createAdapter).toHaveBeenCalled();
        expect(assemblyLibrarySearchAdapterFactory.createTrimbleAssemblyAdapter).not.toHaveBeenCalled();
        expect(cfg!.searchAdapter).toBe(expectedAdapter);
      });

      it('should use AssemblyLibrarySearchAdapterFactory.createTrimbleAssemblyAdapter when migration flag is enabled', async () => {
        featureFlagsApi.getFlagStatus = () => signal(true);

        const transloco = TestBed.inject(TranslocoService);
        jest.spyOn(transloco, 'selectTranslate').mockReturnValue(of('name'));

        const columnFactory = TestBed.inject(ColumnFactory);
        const expectedColumns = [{ dataField: 'column-a', caption: '' }];
        jest.spyOn(columnFactory, 'getColumns').mockReturnValue(of(expectedColumns));

        const contentFilterFactory = TestBed.inject(ContentFilterFactory);
        contentFilterFactory.getFilters = jest.fn(() => [{ property: 'Continent', values: ['APAC'] }]);

        const assemblyLibrarySearchAdapterFactory = TestBed.inject(AssemblyLibrarySearchAdapterFactory);
        const expectedTrimbleAdapter = { kind: 'trimble-adapter' };
        jest
          .spyOn(assemblyLibrarySearchAdapterFactory, 'createTrimbleAssemblyAdapter')
          .mockReturnValue(<any>expectedTrimbleAdapter);

        const assemblySearchAdapterFactory = TestBed.inject(AssemblySearchAdapterFactory);
        assemblySearchAdapterFactory.createAdapter = jest.fn();

        const subject = TestBed.inject(TopazAssembliesSearchConfigFactory);
        let cfg: ContentSearchProviderConfig | undefined;
        await firstValueFrom(subject.getSearchConfig(provider)).then((c) => (cfg = c));

        expect(assemblyLibrarySearchAdapterFactory.createTrimbleAssemblyAdapter).toHaveBeenCalledWith(
          'APAC',
          'orderKey'
        );
        expect(assemblySearchAdapterFactory.createAdapter).not.toHaveBeenCalled();
        expect(cfg!.searchAdapter).toBe(expectedTrimbleAdapter);
      });
    });
  });
});

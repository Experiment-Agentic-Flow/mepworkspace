import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { AssemblySearchAdapterFactory } from '@hcworkspace/shared/content/provider/topaz/assemblies/data-access';
import {
  TOPAZ_ASSEMBLIES_PROVIDER_KEY,
  TopazAssembliesProvider,
} from '@hcworkspace/shared/estimating/content-provider/topaz-assemblies/model';
import { ProviderScope, TranslocoService, TranslocoTestingModule, TRANSLOCO_SCOPE } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { TopazAssembliesSearchConfigFactory } from './topaz-assemblies-search-config.factory';

describe('TopazAssembliesSearchConfigFactory', () => {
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
});

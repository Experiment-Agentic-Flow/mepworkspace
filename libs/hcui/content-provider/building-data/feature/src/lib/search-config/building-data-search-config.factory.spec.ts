import { TestBed } from '@angular/core/testing';
import { BuildingDataSearchAdapter } from '@hcworkspace/hcui/content-provider/building-data/data-access';
import { BUILDING_DATA_PROVIDER_KEY } from '@hcworkspace/hcui/content-provider/building-data/model';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { BuildingDataSearchConfigFactory } from './building-data-search-config.factory';
import { ColumnFactory } from './columns/column.factory';

describe('BuildingDataContentSearchConfig', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        BuildingDataSearchConfigFactory,
        { provide: BuildingDataSearchAdapter, useFactory: () => MockService(BuildingDataSearchAdapter) },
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
    it(`should return configuration that includes a translated name for the provider`, () => {
      const expectedProviderName = 'building-data';
      const validTranslationKey = `providerName`;
      const transloco = TestBed.inject(TranslocoService);

      spyOn(transloco, 'selectTranslate')
        .withArgs(jasmine.anything(), jasmine.anything(), jasmine.anything())
        .and.returnValue(of(''))
        .withArgs(validTranslationKey, jasmine.anything(), jasmine.anything())
        .and.returnValue(of(expectedProviderName));

      const subject = TestBed.inject(BuildingDataSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerName).toEqual(expectedProviderName);
    });

    it('should return configuration with the provider key', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(BuildingDataSearchConfigFactory);
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerKey).toEqual(BUILDING_DATA_PROVIDER_KEY);
    });
  });

  describe('Search Adapter', () => {
    it(`should return configuration with the search adapter`, () => {
      const expectedAdapter = TestBed.inject(BuildingDataSearchAdapter);

      const subject = TestBed.inject(BuildingDataSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.searchAdapter).toEqual(expectedAdapter);
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      spyOn(columnFactory, 'getColumns').and.returnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(BuildingDataSearchConfigFactory);
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'selectTranslate').and.returnValue(translateSubject.asObservable());

    const subject = TestBed.inject(BuildingDataSearchConfigFactory);
    subject.getSearchConfig().subscribe();

    expect(translateSubject.observers.length).toBe(0);
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

    const subject = TestBed.inject(BuildingDataSearchConfigFactory);
    subject.getSearchConfig().subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
  });
});

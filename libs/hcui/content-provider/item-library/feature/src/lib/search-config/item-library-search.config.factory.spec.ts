import { TestBed } from '@angular/core/testing';
import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';
import { ItemLibrarySearchAdapter } from '@hcworkspace/hcui/content-provider/item-library/data-access';
import { ITEM_LIBRARY_PROVIDER_KEY } from '@hcworkspace/hcui/content-provider/item-library/model';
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
import { ColumnFactory } from './columns/column.factory';
import { ItemLibrarySearchConfigFactory } from './item-library-search-config.factory';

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
        ItemLibrarySearchConfigFactory,
        { provide: ItemLibrarySearchAdapter, useFactory: () => MockService(ItemLibrarySearchAdapter) },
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

      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject
        .getSearchConfig(true, DiscriminatorIndustry.Electrical)
        .subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerName).toEqual(expectedProviderName);
    });

    it('should return configuration with the provider key', () => {
      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      subject
        .getSearchConfig(false, DiscriminatorIndustry.Electrical)
        .subscribe((result) => (searchConfig = result));

      expect(searchConfig.providerKey).toEqual(ITEM_LIBRARY_PROVIDER_KEY);
    });
  });

  describe('Search Adapter', () => {
    it(`should return configuration with the search adapter`, () => {
      const expectedAdapter = TestBed.inject(ItemLibrarySearchAdapter);

      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject
        .getSearchConfig(false, DiscriminatorIndustry.Electrical)
        .subscribe((result) => (searchConfig = result));

      expect(searchConfig.searchAdapter).toEqual(expectedAdapter);
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      spyOn(columnFactory, 'getColumns')
        .withArgs(false, DiscriminatorIndustry.Electrical)
        .and.returnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
      subject
        .getSearchConfig(false, DiscriminatorIndustry.Electrical)
        .subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });
  });

  it(`should not leave any active translation subscriptions`, () => {
    const translateSubject = new BehaviorSubject('');
    const transloco = TestBed.inject(TranslocoService);
    spyOn(transloco, 'selectTranslate').and.returnValue(translateSubject.asObservable());

    const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
    subject.getSearchConfig(false, DiscriminatorIndustry.Electrical).subscribe();

    expect(translateSubject.observed).toBeFalsy();
  });

  it(`should lazily load translations for the current feature scope`, () => {
    const expectedScope = { scope: featureScopeName };
    let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
    translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

    const transloco = TestBed.inject(TranslocoService);
    const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

    const subject = TestBed.inject(ItemLibrarySearchConfigFactory);
    subject.getSearchConfig(false, DiscriminatorIndustry.Electrical).subscribe();

    expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
  });
});

import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import {
  ProviderScope,
  TranslocoService,
  TranslocoTestingModule,
  TRANSLOCO_CONFIG,
  TRANSLOCO_SCOPE,
} from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { FavoriteListsSearchConfigFactory } from './favorite-lists-search-config.factory';
import { ListManagementSearchAdapterFactory } from '@hcworkspace/shared/content/list-management/data-access';
import {
  FAVORITE_LISTS_PROVIDER_KEY,
  FavoriteListsProvider,
} from '@hcworkspace/shared/estimating/content-provider/favorite-lists/model';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

describe('FavoriteListsSearchConfigFactory', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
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
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('Provider Details', () => {
    [FavoriteListsProvider.Electrical, FavoriteListsProvider.Mechanical, FavoriteListsProvider.HVAC].forEach(
      (provider) => {
        it(`should return configuration that includes a translated name for the provider`, () => {
          const expectedProviderName = 'favorites';
          const validTranslationKey = `providerName`;
          const transloco = TestBed.inject(TranslocoService);

          spyOn(transloco, 'selectTranslate')
            .withArgs(jasmine.anything(), jasmine.anything(), jasmine.anything())
            .and.returnValue(of(''))
            .withArgs(validTranslationKey, jasmine.anything(), jasmine.anything())
            .and.returnValue(of(expectedProviderName));

          const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
          let searchConfig: ContentSearchProviderConfig;
          subject.getSearchConfig(provider).subscribe((result) => (searchConfig = result));

          expect(searchConfig.providerName).toEqual(expectedProviderName);
        });
      }
    );
  });

  [FavoriteListsProvider.Electrical, FavoriteListsProvider.Mechanical, FavoriteListsProvider.HVAC].forEach(
    (provider) => {
      describe('Search Adapter', () => {
        it(`should return configuration with the search adapter`, () => {
          const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
          let searchConfig: ContentSearchProviderConfig;
          subject.getSearchConfig(provider).subscribe((result) => (searchConfig = result));

          expect(searchConfig.providerKey).toEqual(FAVORITE_LISTS_PROVIDER_KEY);
        });
      });
    }
  );

  describe('Column Configuration', () => {
    [FavoriteListsProvider.Electrical, FavoriteListsProvider.Mechanical, FavoriteListsProvider.HVAC].forEach(
      (provider) => {
        it('should return configuration with the supported columns', () => {
          const expectedColumns = [{ dataField: 'column-a', caption: '' }];
          const columnFactory = TestBed.inject(ColumnFactory);
          spyOn(columnFactory, 'getColumns').and.returnValue(of(expectedColumns));

          let searchConfig: ContentSearchProviderConfig;
          const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
          subject.getSearchConfig(provider).subscribe((result) => (searchConfig = result));

          expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
        });
      }
    );
  });

  describe('Begin Your Search Configuration', () => {
    [FavoriteListsProvider.Electrical, FavoriteListsProvider.Mechanical, FavoriteListsProvider.HVAC].forEach(
      (provider) => {
        it('should assign begin your search title configuration for result component', () => {
          const beginYourSearchTextTitle = 'beginYourSearchTextTitle';
          const expectedColumns = [{ dataField: 'column-a', caption: '' }];
          const columnFactory = TestBed.inject(ColumnFactory);
          spyOn(columnFactory, 'getColumns').and.returnValue(of(expectedColumns));
          const transloco = TestBed.inject(TranslocoService);
          spyOn(transloco, 'selectTranslate')
            .withArgs(jasmine.anything(), jasmine.anything(), jasmine.anything())
            .and.returnValue(of(''))
            .withArgs('beginYourSearchTextTitle', jasmine.anything(), jasmine.anything())
            .and.returnValue(of(beginYourSearchTextTitle));

          let searchConfig: ContentSearchProviderConfig;
          const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
          subject.getSearchConfig(provider).subscribe((result) => (searchConfig = result));

          expect(searchConfig.components.resultsComponent.componentConfig.beginYourSearchTextTitle).toEqual(
            beginYourSearchTextTitle
          );
        });

        it('should assign begin your search message configuration for result component', () => {
          const beginYourSearchTextMessage = 'beginYourSearchTextMessage';
          const expectedColumns = [{ dataField: 'column-a', caption: '' }];
          const columnFactory = TestBed.inject(ColumnFactory);
          spyOn(columnFactory, 'getColumns').and.returnValue(of(expectedColumns));
          const transloco = TestBed.inject(TranslocoService);
          spyOn(transloco, 'selectTranslate')
            .withArgs(jasmine.anything(), jasmine.anything(), jasmine.anything())
            .and.returnValue(of(''))
            .withArgs('beginYourSearchTextMessage', jasmine.anything(), jasmine.anything())
            .and.returnValue(of(beginYourSearchTextMessage));

          let searchConfig: ContentSearchProviderConfig;
          const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
          subject.getSearchConfig(provider).subscribe((result) => (searchConfig = result));

          expect(searchConfig.components.resultsComponent.componentConfig.beginYourSearchTextMessage).toEqual(
            beginYourSearchTextMessage
          );
        });
      }
    );
  });

  [FavoriteListsProvider.Electrical, FavoriteListsProvider.Mechanical, FavoriteListsProvider.HVAC].forEach(
    (provider) => {
      it(`should not leave any active translation subscriptions`, () => {
        const translateSubject = new BehaviorSubject('');
        const transloco = TestBed.inject(TranslocoService);
        spyOn(transloco, 'selectTranslate').and.returnValue(translateSubject.asObservable());

        const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
        subject.getSearchConfig(provider).subscribe();

        expect(translateSubject.observers.length).toBe(0);
      });
    }
  );

  [FavoriteListsProvider.Electrical, FavoriteListsProvider.Mechanical, FavoriteListsProvider.HVAC].forEach(
    (provider) => {
      it(`should lazily load translations for the current feature scope`, () => {
        const expectedScope = { scope: featureScopeName };
        let translocoScopes = TestBed.inject<ProviderScope[]>(TRANSLOCO_SCOPE);
        translocoScopes.push({ scope: 'other-feature-scope' }, expectedScope);

        const transloco = TestBed.inject(TranslocoService);
        const selectTranslateSpy = spyOn(transloco, 'selectTranslate').and.returnValue(of(''));

        const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
        subject.getSearchConfig(provider).subscribe();

        expect(selectTranslateSpy).toHaveBeenCalledWith(jasmine.anything(), jasmine.anything(), expectedScope);
      });
    }
  );

  describe('List Item Resolver', () => {
    it('should convert list item to desire favorite list item format', () => {
      const expectedFavoriteListItem = {
        id: 'id-1',
        catalogNumber: 'catalog-number-1',
        description: 'description-1',
        size: 'size-1',
        itemType: 'item-type-1',
        manufacturer: 'manufacturer-1',
        source: 'source-1',
        sourceId: 'source-id-1',
      };
      const subject = TestBed.inject(FavoriteListsSearchConfigFactory);
      
      const actualFavoriteListItem = subject.listItemResolver({
        id: 'id-1',
        description: 'description-1',
        itemProps: {
          catalogNumber: 'catalog-number-1',
          size: 'size-1',
          itemType: 'item-type-1',
          manufacturerName: 'manufacturer-1',
        },
        source: 'source-1',
        sourceIdentifier: 'source-id-1',
      } as ContentListItem);

      expect(actualFavoriteListItem).toEqual(expectedFavoriteListItem);
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { AltItemsSearchConfigFactory } from './alt-items-search-config.factory';
import { AltItemsAdapter } from '@hcworkspace/sxui/job-analysis/data-access';

describe('AltItemsSearchConfigFactory', () => {
  beforeEach(() => {
    const mockAltItemsAdapter = MockService(AltItemsAdapter, { filterCategoriesSupported: true });
    const mockColumnFactory = MockService(ColumnFactory, { getColumns: () => of([{} as any]) });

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
        AltItemsSearchConfigFactory,
        { provide: AltItemsAdapter, useFactory: () => mockAltItemsAdapter },
        { provide: ColumnFactory, useFactory: () => mockColumnFactory },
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

  describe('getSearchConfig', () => {
    it(`should return correct configuration`, () => {
      const subject = TestBed.inject(AltItemsSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));
      expect(searchConfig.providerKey).toEqual('Alt_Items-Provider-key');
      expect(searchConfig.providerName).toEqual('Alt_Items-Provider-name');
      expect(searchConfig.searchAdapter.paginationMode).toEqual('server');
      expect(searchConfig.searchAdapter.filterCategoriesSupported).toBeTruthy();
      expect(searchConfig.searchAdapter.keywordSearchSupported).toBeTruthy();
      expect(searchConfig.searchAdapter.resultsFilteringSupported).toBeTruthy();
    });
  });

  describe('Column Configuration', () => {
    it('should return configuration with the supported columns', () => {
      const expectedColumns = [{ dataField: 'column-a', caption: '' }];
      const columnFactory = TestBed.inject(ColumnFactory);
      spyOn(columnFactory, 'getColumns').and.returnValue(of(expectedColumns));

      let searchConfig: ContentSearchProviderConfig;
      const subject = TestBed.inject(AltItemsSearchConfigFactory);
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });
  });
});

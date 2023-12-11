import { TestBed } from '@angular/core/testing';
import { ContentSearchProviderConfig } from '@hcworkspace/shared/content/unified-search/feature';
import { TranslocoTestingModule, TRANSLOCO_SCOPE } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { of } from 'rxjs';
import { featureScopeName } from '../transloco.scope';
import { ColumnFactory } from './columns/column.factory';
import { EditComponentSearchConfigFactory } from './edit-component-search-config.factory';
import {
  ContentToolsFacade,
  EditComponentAdapter,
} from '@hcworkspace/construction-content-portal/content-tools/data-access';

describe('EditComponentSearchConfigFactory', () => {
  beforeEach(() => {
    const mockeditComponentAdapter = MockService(EditComponentAdapter, { filterCategoriesSupported: true });
    const mockColumnFactory = MockService(ColumnFactory, { getColumns: () => of([{} as any]) });
    const contentToolsFacadeStub = MockService(ContentToolsFacade, {
      rowClicked: () => {},
      isRowClicked$: of({
        flag: false,
        productName: '',
      }),
    });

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
        EditComponentSearchConfigFactory,
        { provide: EditComponentAdapter, useFactory: () => mockeditComponentAdapter },
        { provide: ColumnFactory, useFactory: () => mockColumnFactory },
        {
          provide: TRANSLOCO_SCOPE,
          useValue: {
            scope: featureScopeName,
          },
          multi: true,
        },
        { provide: ContentToolsFacade, useFactory: () => contentToolsFacadeStub },
      ],
    });
  });

  describe('getSearchConfig', () => {
    it(`should return correct configuration`, () => {
      const subject = TestBed.inject(EditComponentSearchConfigFactory);
      let searchConfig: ContentSearchProviderConfig;
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));
      expect(searchConfig.providerKey).toEqual('Edit-component-Provider-key');
      expect(searchConfig.providerName).toEqual('Edit-component-Provider-name');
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
      const subject = TestBed.inject(EditComponentSearchConfigFactory);
      subject.getSearchConfig().subscribe((result) => (searchConfig = result));

      expect(searchConfig.components.resultsComponent.componentConfig.gridOptions.columns).toEqual(expectedColumns);
    });
  });
});

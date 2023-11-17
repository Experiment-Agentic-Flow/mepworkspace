import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  SearchFilterCategory,
  SearchParams,
  SearchResults,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of, throwError } from 'rxjs';
import { ListManagementSearchAdapter } from './list-management-search.adapter';
import { ContentListManagementService } from '../services/content-list-management.service';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

describe('ListManagementSearchAdapter', () => {
  let listCategories: string[];

  const contentListManagementServiceStub = MockService(ContentListManagementService, {
    loadLists(categories, parentId) {
      return EMPTY;
    },
    loadListItems(listId) {
      return EMPTY;
    },
  });

  const listItemResolver = (listItem: ContentListItem) => ({ ...listItem });

  beforeEach(() => {
    listCategories = [];
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ListManagementSearchAdapter,
        {
          provide: ListManagementSearchAdapter,
          useFactory: () =>
            new ListManagementSearchAdapter(contentListManagementServiceStub, listCategories, listItemResolver),
        },
        { provide: ContentListManagementService, useFactory: () => contentListManagementServiceStub },
      ],
    });
  });

  it('should create', () => {
    const subject = TestBed.inject(ListManagementSearchAdapter);
    expect(subject).toBeDefined();
  });

  it('should be configured as supporting category search', () => {
    const subject = TestBed.inject(ListManagementSearchAdapter);
    expect(subject.filterCategoriesSupported).toEqual(true);
  });

  it('should be configured to support client side paging', () => {
    const subject = TestBed.inject(ListManagementSearchAdapter);
    expect(subject.paginationMode).toEqual('client');
  });

  it('should be configured not to support keyword search', () => {
    const subject = TestBed.inject(ListManagementSearchAdapter);
    expect(subject.keywordSearchSupported).toEqual(false);
  });

  it('should be configured to not support results filtering', () => {
    const subject = TestBed.inject(ListManagementSearchAdapter);
    expect(subject.resultsFilteringSupported).toEqual(false);
  });

  it('should be configured to support all level category search', () => {
    const subject = TestBed.inject(ListManagementSearchAdapter);
    expect(subject.categorySearchLevel).toEqual('all');
  });

  describe('runSearchQuery', () => {
    it('should return an search results based on selected category', () => {
      const subject = TestBed.inject(ListManagementSearchAdapter);
      const listId = 'list-id-1';
      const expected = [
        {
          id: 'list-item-id-1',
          description: 'list-item-description-1',
          itemProps: {
            catalogNumber: 'list-item-catalog-number-1',
          },
          source: 'list-item-source-1',
          sourceIdentifier: 'list-item-source-identifier-1',
          listId: 'list-id-1',
        } as ContentListItem,
      ];
      const contentListManagementService = TestBed.inject(ContentListManagementService);
      spyOn(contentListManagementService, 'loadListItems').withArgs(listId).and.returnValue(of(expected));

      let result: SearchResults;
      const searchParams = {
        filters: [{ filterKey: listId }],
      } as SearchParams;
      subject.runSearchQuery(searchParams).subscribe((response) => (result = response));

      expect(result).toEqual({ data: expected });
    });

    it('should throw error when failed to return search results', () => {
      const subject = TestBed.inject(ListManagementSearchAdapter);
      const listId = 'list-id-1';
      const contentListManagementService = TestBed.inject(ContentListManagementService);
      spyOn(contentListManagementService, 'loadListItems').withArgs(listId).and.returnValue(throwError('error'));

      let result: string;
      const searchParams = {
        filters: [{ filterKey: listId }],
      } as SearchParams;
      subject.runSearchQuery(searchParams).subscribe((response) => {}, (error) => (result = error));  

      expect(result).toEqual('error');
    });
  });

  describe('Load Filter Categories', () => {
    it('should provide the top level category', () => {
      listCategories = ['listA', 'listB'];
      const contentListManagementService = TestBed.inject(ContentListManagementService);
      spyOn(contentListManagementService, 'loadLists')
        .withArgs(listCategories)
        .and.returnValue(
          of([{ id: 'list-id-1', description: 'list-description-1', hasChildren: true, parentId: null }])
        );
      const subject = TestBed.inject(ListManagementSearchAdapter);

      let result: SearchFilterCategory[];
      subject.loadFilterCategories().subscribe((categories) => (result = categories));

      const category = result[0];
      expect(category.id).toBeDefined();
      expect(category.filterKey).toEqual('list-id-1');
      expect(category.filterHeading).toEqual('list-description-1');
      expect(category.hasChildren).toBeTruthy();
    });
  });

  describe('Load Filter Subcategories', () => {
    it('should load sub list categories when root level categories selected', () => {
      listCategories = ['listA', 'listB'];
      const contentListManagementService = TestBed.inject(ContentListManagementService);
      spyOn(contentListManagementService, 'loadLists')
        .withArgs(listCategories, 'list-id-1')
        .and.returnValue(
          of([{ id: 'list-id-2', description: 'list-description-2', hasChildren: false, parentId: 'list-id-1' }])
        );
      const subject = TestBed.inject(ListManagementSearchAdapter);

      let result: SearchFilterCategory[];
      subject.loadFilterSubCategories('list-id-1', 'list-id-1').subscribe((categories) => (result = categories));

      const category = result[0];
      expect(category.id).toBeDefined();
      expect(category.filterKey).toEqual('list-id-2');
      expect(category.filterHeading).toEqual('list-description-2');
      expect(category.hasChildren).toBeFalsy();
    });
  });
});

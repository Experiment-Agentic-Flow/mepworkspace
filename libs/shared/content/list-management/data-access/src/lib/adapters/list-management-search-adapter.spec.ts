import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  SearchFilterCategory,
  SearchParams,
  SearchResults,
} from '@hcworkspace/shared/content/unified-search/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { ListManagementSearchAdapter } from './list-management-search.adapter';
import { ContentListManagementService } from '../services/content-list-management.service';
import { ContentListItem } from '@hcworkspace/shared/content/list-management/model';

describe('ListManagementSearchAdapter', () => {
  let listCategories: string[];
  let sourceFilters: string[];
  let searchFields: string[];

  const contentListManagementServiceStub = MockService(ContentListManagementService, {
    loadLists(categories, parentId) {
      return EMPTY;
    },
    loadListItems(listId) {
      return EMPTY;
    },
  });

  beforeEach(() => {
    listCategories = [];
    sourceFilters = [];
    searchFields = [];
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ListManagementSearchAdapter,
        {
          provide: ListManagementSearchAdapter,
          useFactory: () =>
            new ListManagementSearchAdapter(
              contentListManagementServiceStub,
              listCategories,
              sourceFilters,
              searchFields
            ),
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
      sourceFilters = ['source-1', 'source-2'];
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
      jest.spyOn(contentListManagementService, 'loadListItems').mockReturnValue(of(expected));

      let result: SearchResults;
      const searchParams = {
        filters: [{ filterKey: listId }],
      } as SearchParams;
      subject.runSearchQuery(searchParams).subscribe((response) => (result = response));

      expect(contentListManagementService.loadListItems).toHaveBeenCalledWith(listId, sourceFilters, undefined);
      expect(result).toEqual({ data: expected });
    });

    it('should return an search results based on keyword', () => {
      listCategories = ['listA', 'listB'];
      searchFields = ['description'];
      const subject = TestBed.inject(ListManagementSearchAdapter);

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
      jest.spyOn(contentListManagementService, 'searchListItems').mockReturnValue(of(expected));

      let result: SearchResults;
      const searchParams = {
        searchTerm: 'description-1',
      } as SearchParams;
      subject.runSearchQuery(searchParams).subscribe((response) => (result = response));

      expect(contentListManagementService.searchListItems).toHaveBeenCalledWith(
        'description-1',
        listCategories,
        searchFields
      );
      expect(result).toEqual({ data: expected });
    });
  });

  describe('Load Filter Categories', () => {
    it('should provide the top level category', () => {
      listCategories = ['listA', 'listB'];
      const contentListManagementService = TestBed.inject(ContentListManagementService);
      jest
        .spyOn(contentListManagementService, 'loadLists')
        .mockReturnValue(
          of([
            { id: 'list-id-1', description: 'list-description-1', hasChildren: true, parentId: null, isSeeded: false },
          ])
        );

      const subject = TestBed.inject(ListManagementSearchAdapter);

      let result: SearchFilterCategory[];
      subject.loadFilterCategories().subscribe((categories) => (result = categories));

      const category = result[0];
      expect(contentListManagementService.loadLists).toHaveBeenCalledWith(listCategories, undefined, null, undefined);
      expect(category.id).toBeDefined();
      expect(category.filterKey).toEqual('list-id-1');
      expect(category.filterHeading).toEqual('list-description-1');
      expect(category.hasChildren).toBeTruthy();
    });

    it('should provide the top level category with entityId when provided', () => {
      listCategories = ['listA', 'listB'];
      const entityId = 'estimate-123';
      const contentListManagementService = TestBed.inject(ContentListManagementService);
      jest
        .spyOn(contentListManagementService, 'loadLists')
        .mockReturnValue(
          of([
            { id: 'list-id-1', description: 'list-description-1', hasChildren: true, parentId: null, isSeeded: false },
          ])
        );

      // Create adapter with entityId
      const adapter = new ListManagementSearchAdapter(
        contentListManagementService,
        listCategories,
        sourceFilters,
        searchFields,
        undefined,
        entityId
      );

      let result: SearchFilterCategory[];
      adapter.loadFilterCategories().subscribe((categories) => (result = categories));

      const category = result[0];
      expect(contentListManagementService.loadLists).toHaveBeenCalledWith(listCategories, entityId, null, undefined);
      expect(category.id).toBeDefined();
      expect(category.filterKey).toEqual('list-id-1');
      expect(category.filterHeading).toEqual('list-description-1');
      expect(category.hasChildren).toBeTruthy();
    });

    it('should provide the top level category with both entityId and orderBy when provided', () => {
      listCategories = ['listA', 'listB'];
      const entityId = 'estimate-999';
      const orderBy = 'orderKey';
      const contentListManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(contentListManagementService, 'loadLists').mockReturnValue(
        of([
          {
            id: 'list-id-1',
            description: 'list-description-1',
            hasChildren: true,
            parentId: null,
            isSeeded: false,
            orderKey: 1,
          },
        ])
      );

      // Create adapter with both entityId and orderBy
      const adapter = new ListManagementSearchAdapter(
        contentListManagementService,
        listCategories,
        sourceFilters,
        searchFields,
        orderBy,
        entityId
      );

      let result: SearchFilterCategory[];
      adapter.loadFilterCategories().subscribe((categories) => (result = categories));

      const category = result[0];
      expect(contentListManagementService.loadLists).toHaveBeenCalledWith(listCategories, entityId, null, orderBy);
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
      jest.spyOn(contentListManagementService, 'loadLists').mockReturnValue(
        of([
          {
            id: 'list-id-2',
            description: 'list-description-2',
            hasChildren: false,
            parentId: 'list-id-1',
            isSeeded: false,
          },
        ])
      );
      const subject = TestBed.inject(ListManagementSearchAdapter);

      let result: SearchFilterCategory[];
      subject.loadFilterSubCategories('list-id-1', 'list-id-1').subscribe((categories) => (result = categories));

      const category = result[0];
      expect(contentListManagementService.loadLists).toHaveBeenCalledWith(
        listCategories,
        undefined,
        'list-id-1',
        undefined
      );
      expect(category.id).toBeDefined();
      expect(category.filterKey).toEqual('list-id-2');
      expect(category.filterHeading).toEqual('list-description-2');
      expect(category.hasChildren).toBeFalsy();
    });

    it('should load sub list categories with both entityId and orderBy when provided', () => {
      listCategories = ['listA', 'listB'];
      const entityId = 'estimate-789';
      const orderBy = 'orderKey';
      const contentListManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(contentListManagementService, 'loadLists').mockReturnValue(
        of([
          {
            id: 'list-id-3',
            description: 'list-description-3',
            hasChildren: false,
            parentId: 'list-id-1',
            isSeeded: false,
            orderKey: 1,
          },
        ])
      );

      const adapter = new ListManagementSearchAdapter(
        contentListManagementService,
        listCategories,
        sourceFilters,
        searchFields,
        orderBy,
        entityId
      );

      let result: SearchFilterCategory[];
      adapter.loadFilterSubCategories('list-id-1', 'list-id-1').subscribe((categories) => (result = categories));

      const category = result[0];
      expect(contentListManagementService.loadLists).toHaveBeenCalledWith(
        listCategories,
        entityId,
        'list-id-1',
        orderBy
      );
      expect(category.id).toBeDefined();
      expect(category.filterKey).toEqual('list-id-3');
      expect(category.filterHeading).toEqual('list-description-3');
      expect(category.hasChildren).toBeFalsy();
    });
  });
});

describe('ListManagementSearchAdapter with OrderBy', () => {
  let listCategories: string[];
  let sourceFilters: string[];
  let searchFields: string[];
  let orderBy: string;

  const contentListManagementServiceStub = MockService(ContentListManagementService, {
    loadLists(categories, parentId, orderBy) {
      return EMPTY;
    },
    loadListItems(listId, sourceFilters, orderBy) {
      return EMPTY;
    },
  });

  beforeEach(() => {
    listCategories = [];
    sourceFilters = [];
    searchFields = [];
    orderBy = 'orderKey';
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ListManagementSearchAdapter,
        {
          provide: ListManagementSearchAdapter,
          useFactory: () =>
            new ListManagementSearchAdapter(
              contentListManagementServiceStub,
              listCategories,
              sourceFilters,
              searchFields,
              orderBy
            ),
        },
        { provide: ContentListManagementService, useFactory: () => contentListManagementServiceStub },
      ],
    });
  });

  describe('runSearchQuery with OrderBy', () => {
    it('should pass orderBy parameter when loading list items', () => {
      sourceFilters = ['source-1', 'source-2'];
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
      jest.spyOn(contentListManagementService, 'loadListItems').mockReturnValue(of(expected));

      let result: SearchResults;
      const searchParams = {
        filters: [{ filterKey: listId }],
      } as SearchParams;
      subject.runSearchQuery(searchParams).subscribe((response) => (result = response));

      expect(contentListManagementService.loadListItems).toHaveBeenCalledWith(listId, sourceFilters, orderBy);
      expect(result).toEqual({ data: expected });
    });

    it('should pass orderBy parameter when loading list items based on keyword', () => {
      listCategories = ['listA', 'listB'];
      searchFields = ['description'];
      const subject = TestBed.inject(ListManagementSearchAdapter);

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
      jest.spyOn(contentListManagementService, 'searchListItems').mockReturnValue(of(expected));

      let result: SearchResults;
      const searchParams = {
        searchTerm: 'description-1',
      } as SearchParams;
      subject.runSearchQuery(searchParams).subscribe((response) => (result = response));

      expect(contentListManagementService.searchListItems).toHaveBeenCalledWith(
        'description-1',
        listCategories,
        searchFields
      );
      expect(result).toEqual({ data: expected });
    });
  });

  describe('Load Filter Categories with OrderBy', () => {
    it('should pass orderBy parameter when loading filter categories', () => {
      listCategories = ['listA', 'listB'];
      const contentListManagementService = TestBed.inject(ContentListManagementService);
      jest
        .spyOn(contentListManagementService, 'loadLists')
        .mockReturnValue(
          of([
            { id: 'list-id-1', description: 'list-description-1', hasChildren: true, parentId: null, isSeeded: false },
          ])
        );

      const subject = TestBed.inject(ListManagementSearchAdapter);

      let result: SearchFilterCategory[];
      subject.loadFilterCategories().subscribe((categories) => (result = categories));

      const category = result[0];
      expect(contentListManagementService.loadLists).toHaveBeenCalledWith(listCategories, undefined, null, orderBy);
      expect(category.id).toBeDefined();
      expect(category.filterKey).toEqual('list-id-1');
      expect(category.filterHeading).toEqual('list-description-1');
      expect(category.hasChildren).toBeTruthy();
    });
  });

  describe('Load Filter Subcategories with OrderBy', () => {
    it('should pass orderBy parameter when loading filter subcategories', () => {
      listCategories = ['listA', 'listB'];
      const contentListManagementService = TestBed.inject(ContentListManagementService);
      jest.spyOn(contentListManagementService, 'loadLists').mockReturnValue(
        of([
          {
            id: 'list-id-2',
            description: 'list-description-2',
            hasChildren: false,
            parentId: 'list-id-1',
            isSeeded: false,
          },
        ])
      );
      const subject = TestBed.inject(ListManagementSearchAdapter);

      let result: SearchFilterCategory[];
      subject.loadFilterSubCategories('list-id-1', 'list-id-1').subscribe((categories) => (result = categories));

      const category = result[0];
      expect(contentListManagementService.loadLists).toHaveBeenCalledWith(
        listCategories,
        undefined,
        'list-id-1',
        orderBy
      );
      expect(category.id).toBeDefined();
      expect(category.filterKey).toEqual('list-id-2');
      expect(category.filterHeading).toEqual('list-description-2');
      expect(category.hasChildren).toBeFalsy();
    });
  });
});

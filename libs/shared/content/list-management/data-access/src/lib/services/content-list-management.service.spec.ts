import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import { ContentListManagementService } from './content-list-management.service';

describe('ContentListManagementService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentListManagementService,
        { provide: LIST_MANAGEMENT_BASE_URI, useFactory: () => 'http://contentlistmanager.service' },
      ],
    });
  });

  it('should be created', () => {
    const contentListManagementService: ContentListManagementService = TestBed.inject(ContentListManagementService);
    expect(contentListManagementService).toBeTruthy();
  });

  describe('loadContentLists', () => {
    it('should call the specified URI with selected categories', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.loadLists(['Electrical']).subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists?categories=Electrical`
      );
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.body).toBeNull();
    });

    it('should call the specified URI with selected categories and parentId', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.loadLists(['Electrical'], null, 'id').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists?categories=Electrical&parentId=id`
      );
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.body).toBeNull();
    });

    it('should call the specified URI with selected categories and orderBy', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.loadLists(['Electrical'], null, null, 'orderBy').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists?categories=Electrical&orderBy=orderBy`
      );
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.body).toBeNull();
    });

    it('should call the specified URI with selected categories, entityId and orderBy', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.loadLists(['Electrical'], 'entityId', null, 'orderBy').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists?categories=Electrical&orderBy=orderBy&entityId=entityId`
      );
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.body).toBeNull();
    });
  });

  describe('checkListExists', () => {
    it('should make a GET request to the listexists endpoint using the configured base URI', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);

      subject.checkListExists('-', []).subscribe();

      const testRequest = httpTestingController.expectOne(
        (req) => req.method === 'GET' && req.url.startsWith(`${listManagementURI}/contentlist/lists/listexists`)
      );
      testRequest.flush({});

      expect(testRequest.request.body).toBeNull();
    });

    it('should send the specified description as a query parameter', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);

      const description = 'Electrical';
      subject.checkListExists(description, []).subscribe();

      const testRequest = httpTestingController.expectOne((req) => req.params.get('description') === description);
      testRequest.flush({});
    });

    it('should send the specified parentId as a query parameter', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);

      const parentId = 'parent-123';
      subject.checkListExists('-', [], parentId).subscribe();

      const testRequest = httpTestingController.expectOne((req) => req.params.get('parentId') === parentId);
      testRequest.flush({});
    });

    it('should send the specified entityId as a query parameter', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);

      const entityId = 'entity-123';
      subject.checkListExists('-', [], null, entityId).subscribe();

      const testRequest = httpTestingController.expectOne((req) => req.params.get('entityId') === entityId);
      testRequest.flush({});
    });

    it('should send all the specified categories as query parameters', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);

      const categories = ['CategoryA', 'CategoryB'];
      subject.checkListExists('-', categories).subscribe();

      const testRequest = httpTestingController.expectOne((req) => {
        return categories.every((category) => req.params.getAll('categories').includes(category));
      });
      testRequest.flush({});
    });

    it('should return the result of the check', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);

      const emits = [];
      subject.checkListExists('-', []).subscribe((exists) => emits.push(exists));

      const testRequest = httpTestingController.expectOne((req) => req.method === 'GET');
      testRequest.flush(true);

      expect(emits[0]).toBe(true);
    });
  });

  describe('addContentList', () => {
    it('should call the specified URI with selected categories and contentList', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject
        .addContentList(['Electrical'], { parentId: 'id' } as ContentList)
        .subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual({
        categories: ['Electrical'],
        parentId: 'id',
      });
    });
  });

  describe('addItemToList', () => {
    it('should POST to the specified lists items URI', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const listId = 'list-id';
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];

      const resolvedItem = {
        description: 'item-description',
        sourceIdentifier: 'item-id',
        itemProps: { prop: 'item-prop' },
        source: 'source',
        sourceName: 'source-name',
      };

      subject.addItemToList(listId, { ...resolvedItem }).subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/${listId}/items`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual(resolvedItem);
    });
  });

  describe('loadListItems', () => {
    it('should get list items based on list id and source filters', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const listId = 'list-id';
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];

      const data = [
        {
          description: 'item-description',
          sourceIdentifier: 'item-id',
          itemProps: { prop: 'item-prop' },
          source: 'source',
          sourceName: 'source-name',
        },
      ];

      subject.loadListItems(listId, ['source-1', 'source-2']).subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/${listId}/items?sourceFilters=source-1&sourceFilters=source-2`
      );
      testRequest.flush({ data });

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual(data);
    });

    it('should get list items based on list id', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const listId = 'list-id';
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];

      const data = [
        {
          description: 'item-description',
          sourceIdentifier: 'item-id',
          itemProps: { prop: 'item-prop' },
          source: 'source',
          sourceName: 'source-name',
        },
      ];

      subject.loadListItems(listId).subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/${listId}/items?`);
      testRequest.flush({ data });

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual(data);
    });

    it('should get list items based on list id and orderBy', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const listId = 'list-id';
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];

      const data = [
        {
          description: 'item-description',
          sourceIdentifier: 'item-id',
          itemProps: { prop: 'item-prop' },
          source: 'source',
          sourceName: 'source-name',
        },
      ];

      subject.loadListItems(listId, [], 'orderBy').subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/${listId}/items?orderBy=orderBy`
      );
      testRequest.flush({ data });

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual(data);
    });
  });

  describe('loadSanitizedListItems', () => {
    it('should load sanitized list items with pageNumber and pageSize query parameters', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];

      const response = {
        data: [
          {
            description: 'item-description',
            sourceIdentifier: 'item-id',
            itemProps: { prop: 'item-prop' },
            source: 'source',
            sourceName: 'source-name',
          },
        ],
        pageNumber: 1,
        pageSize: 20,
        totalCount: 25,
      };

      subject.loadSanitizedListItems(1, 20).subscribe((result) => emits.push(result));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/items/sanitized?pageNumber=1&pageSize=20`
      );
      testRequest.flush(response);

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.params.get('pageNumber')).toEqual('1');
      expect(testRequest.request.params.get('pageSize')).toEqual('20');
      expect(emits[0]).toEqual(response);
    });
  });

  describe('deleteItem', () => {
    it('should call the specified URI with selected listId and itemId', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.deleteItem('listId', 'itemId').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/listId/items/itemId`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.body).toBeNull();
    });
  });

  describe('deleteList', () => {
    it('should call the specified URI with selected listId', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.deleteList('id').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/id`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('DELETE');
      expect(testRequest.request.body).toBeNull();
    });
  });

  describe('moveList', () => {
    it('should call the specified URI with selected listId and lowerBoundId, upperBoundId and destinationListId', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject
        .moveList('list-id', 'lowerBoundId', 'upperBoundId', 'destinationListId')
        .subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/list-id/move`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual({
        lowerBoundId: 'lowerBoundId',
        upperBoundId: 'upperBoundId',
        destinationListId: 'destinationListId',
      });
    });
  });

  describe('renameList', () => {
    it('should call the specified URI with selected listId and newDescription', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.renameList('id', 'newDescription').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/id`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('PATCH');
      expect(testRequest.request.body).toEqual([{ op: 'replace', path: '/description', value: 'newDescription' }]);
    });
  });

  describe('getItem', () => {
    it('should call the specified URI with selected itemId', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const item = {
        description: 'item-description',
        sourceIdentifier: 'item-id',
        itemProps: { prop: 'item-prop' },
        source: 'source',
        sourceName: 'source-name',
      };

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.getItem('itemId').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/items/itemId`);
      testRequest.flush(item);

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual(item);
    });
  });

  describe('getItemsByIds', () => {
    it('should call the specified URI with selected items Ids', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const items = [
        {
          description: 'item-description',
          sourceIdentifier: 'item-id',
          itemProps: { prop: 'item-prop' },
          source: 'source',
          sourceName: 'source-name',
        },
        {
          description: 'item-description',
          sourceIdentifier: 'item-id',
          itemProps: { prop: 'item-prop' },
          source: 'source',
          sourceName: 'source-name',
        },
      ];

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.getItemsByIds(['itemId1', 'item2']).subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/items`);
      testRequest.flush(items);

      expect(testRequest.request.method).toEqual('POST');
      expect(emits[0]).toEqual(items);
    });
  });

  describe('searchListItems', () => {
    it('should search list items based on keyword', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const keyword = 'description';
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];

      const data = [
        {
          description: 'item-description',
          sourceIdentifier: 'item-id',
          itemProps: { prop: 'item-prop' },
          source: 'source',
          sourceName: 'source-name',
        },
      ];

      subject
        .searchListItems(keyword, ['listA', 'listB'], ['fieldA', 'fieldB'])
        .subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/items/search/${encodeURIComponent(
          keyword
        )}?listCategories=listA&listCategories=listB&searchFields=fieldA&searchFields=fieldB`
      );
      testRequest.flush({ data });

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual(data);
    });
  });

  describe('updateItem', () => {
    it('should make a patch request specifying the correct url that includes the listId and itemId', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.updateItem('list-id', 'item-id', {}).subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/list-id/items/item-id`
      );
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('PATCH');
    });

    it('should make a patch request that converts the partial item containing updates into a valid patch requests', () => {
      const partialItemWithUpdates = {
        description: 'description-value',
        itemProps: {
          propA: 'prop-a-value',
          propB: {
            nestedProp: 'deep-nested-prop-value',
          },
        },
      };
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.updateItem('list-id', 'item-id', partialItemWithUpdates).subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/list-id/items/item-id`
      );
      testRequest.flush({ data: {} });

      expect(testRequest.request.body).toEqual([
        { op: 'replace', path: '/description', value: 'description-value' },
        { op: 'replace', path: '/itemProps/propA', value: 'prop-a-value' },
        { op: 'replace', path: '/itemProps/propB/nestedProp', value: 'deep-nested-prop-value' },
      ]);
    });
  });

  describe('sanitizedItemsCount', () => {
    it('should call the specified URI with categories params to get the sanitized items count', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const categories = ['category1', 'category2'];

      // Act
      const emits = [];
      subject.sanitizedItemsCount(categories).subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/items/sanitized/count?categories=category1&categories=category2`
      );
      testRequest.flush(5);

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual(5);
    });
  });

  describe('acceptAllSanitizedItems', () => {
    it('should call the specified URI to accept all sanitized items', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      const categories = ['category1', 'category2'];
      subject.acceptAllSanitizedItems(categories).subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/items/unsetSanitizedProperties`
      );
      testRequest.flush(5);

      expect(testRequest.request.method).toEqual('POST');
      expect(testRequest.request.body).toEqual({ categories });
      expect(emits[0]).toBeTruthy();
    });
  });

  describe('moveListItem', () => {
    it('should call the specified URI to move a list item', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.moveListItem('itemId', 'lowerBoundId', 'upperBoundId').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/items/itemId/move`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.body).toEqual({ lowerBoundId: 'lowerBoundId', upperBoundId: 'upperBoundId' });
      expect(testRequest.request.method).toEqual('POST');
      expect(emits[0]).toBeTruthy();
    });
  });

  describe('getDescendantsListIds', () => {
    it('should call the specified URI to get the descendants list IDs', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.getDescendantsListIds('listId').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/listId/descendant-ids`
      );
      testRequest.flush(['id1', 'id2']);

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual(['id1', 'id2']);
    });
  });
});

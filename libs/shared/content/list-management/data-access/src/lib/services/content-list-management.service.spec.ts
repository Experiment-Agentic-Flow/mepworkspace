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
      subject.loadLists(['Electrical'], 'id').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists?categories=Electrical&parentId=id`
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

    it('should send the specified description as a query paramter', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);

      const description = 'Electrical';
      subject.checkListExists(description, []).subscribe();

      const testRequest = httpTestingController.expectOne((req) => req.params.get('description') === description);
      testRequest.flush({});
    });

    it('should send the specified parentId as a query paramter', () => {
      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);

      const parentId = 'parent-123';
      subject.checkListExists('-', [], parentId).subscribe();

      const testRequest = httpTestingController.expectOne((req) => req.params.get('parentId') === parentId);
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

      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/${listId}/items`);
      testRequest.flush({ data });

      expect(testRequest.request.method).toEqual('GET');
      expect(emits[0]).toEqual(data);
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
    it('should call the specified URI with selected listId and newParentId', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.moveList('id', 'newId').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/id`);
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('PATCH');
      expect(testRequest.request.body).toEqual([{ op: 'replace', path: '/parentId', value: 'newId' }]);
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

      const items = [{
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
      }];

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

  describe('loadCustomData', () => {
    it('should return mock data', () => {
      const mockData: any[] = [
        {
          id: '1847526',
          topazId: '02df984d-8682-49b8-9843-39a74e42ece9',//cable 1
          discountMultiplier: 15,
          netPrice: 20,
          customLabor: 7
        },
        {
          id: '85182',
          topazId: '3a3b872c-5035-492e-904d-36ea83d305b3', //cable 3
          discountMultiplier: 7,
          netPrice: 13,
          customLabor: 5
        },
        {
          id: '82157523',
          topazId: '2f301701-4958-4fc8-b5b8-573673292218', //cable 6
          discountMultiplier: 90,
          netPrice: 354,
          customLabor: 19
        },
        {
          id: '4715285',
          topazId: '1c1f837e-2d1e-474e-857e-6ca3887f34a7', //cable 10
          discountMultiplier: 30,
          netPrice: 90,
          customLabor: 80
        },
        {
          id: '27410658',
          topazId: '38c488fa-bd0f-456a-a407-a674e3d7ca1d', //drilldown component group-> conduit System-> Conduit -> IMC Conduit 1
          discountMultiplier: 6,
          netPrice: 80,
          customLabor: 35
        },
        {
          id: '841185217',
          topazId: '17cc458c-5b61-46dd-bcea-c0eeb01f9c90', //drilldown component group-> conduit System-> Conduit -> IMC Conduit 4
          discountMultiplier: 92,
          netPrice: 13,
          customLabor: 60
        },
        {
          id: '1847526',
          topazId: '2adc6e9e-d5cf-4f99-9422-c5a3ecc1d1ae', //Manufacturer -> ABB -> Consumables 1
          discountMultiplier: 25,
          netPrice: 75,
          customLabor: 348
        },
        {
          id: '1574368',
          topazId: '2d287a33-997b-450b-b255-f24c7d4550e2', //Manufacturer -> ABB -> Consumables 2
          discountMultiplier: 36,
          netPrice: 72,
          customLabor: 50
        },
      ];
      const mockTopazIds = ['8428', '41516', '41648'];

      const subject = TestBed.inject(ContentListManagementService);

      const emits = [];
      subject.loadCustomData([]).subscribe((response) => emits.push(response));
    })
  })
});

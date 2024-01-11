import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContentListManagementService } from './content-list-management.service';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import { ContentList } from '@hcworkspace/shared/content/list-management/model';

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
    it('should call the specified URI with selected description', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.checkListExists('Electrical').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/listexists?description=Electrical`
      );
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.body).toBeNull();
    });

    it('should call the specified URI with selected description and parentId', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);

      const httpTestingController = TestBed.inject(HttpTestingController);
      const subject = TestBed.inject(ContentListManagementService);
      const emits = [];
      subject.checkListExists('Electrical', 'id').subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/listexists?description=Electrical&parentId=id`
      );
      testRequest.flush({ data: {} });

      expect(testRequest.request.method).toEqual('GET');
      expect(testRequest.request.body).toBeNull();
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

      subject.loadListItems(listId, ['source-1', 'source-2']).subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/${listId}/items?sourceFilters=source-1&sourceFilters=source-2`
      );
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
});

import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ContentListManagerService } from './content-list-manager.service';
import { LIST_MANAGER_BASE_URI } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { ContentList } from '@hcworkspace/shared/estimating/custom-assemblies/model';

describe('ContentListManagerService', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        ContentListManagerService,
        { provide: LIST_MANAGER_BASE_URI, useFactory: () => 'http://contentlistmanager.service' },
      ],
    });
  });

  it('should be created', () => {
    const contentListManagementService: ContentListManagerService = TestBed.inject(ContentListManagerService);
    expect(contentListManagementService).toBeTruthy();
  });

  // describe('loadContentLists', () => {
  //   it('should call the specified URI with selected categories', () => {
  //     const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);

  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);
  //     const emits = [];
  //     subject.loadLists(['Electrical']).subscribe((response) => emits.push(response));
  //     const testRequest = httpTestingController.expectOne(
  //       `${listManagementURI}/contentlist/lists?categories=Electrical`
  //     );
  //     testRequest.flush({ data: {} });

  //     expect(testRequest.request.method).toEqual('GET');
  //     expect(testRequest.request.body).toBeNull();
  //   });

  //   it('should call the specified URI with selected categories and parentId', () => {
  //     const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);

  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);
  //     const emits = [];
  //     subject.loadLists(['Electrical'], 'id').subscribe((response) => emits.push(response));
  //     const testRequest = httpTestingController.expectOne(
  //       `${listManagementURI}/contentlist/lists?categories=Electrical&parentId=id`
  //     );
  //     testRequest.flush({ data: {} });

  //     expect(testRequest.request.method).toEqual('GET');
  //     expect(testRequest.request.body).toBeNull();
  //   });
  // });

  // describe('checkListExists', () => {
  //   it('should make a GET request to the listexists endpoint using the configured base URI', () => {
  //     const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);
  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);

  //     subject.checkListExists('-', []).subscribe();

  //     const testRequest = httpTestingController.expectOne(
  //       (req) => req.method === 'GET' && req.url.startsWith(`${listManagementURI}/contentlist/lists/listexists`)
  //     );
  //     testRequest.flush({});

  //     expect(testRequest.request.body).toBeNull();
  //   });

  //   it('should send the specified description as a query paramter', () => {
  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);

  //     const description = 'Electrical';
  //     subject.checkListExists(description, []).subscribe();

  //     const testRequest = httpTestingController.expectOne((req) => req.params.get('description') === description);
  //     testRequest.flush({});
  //   });

  //   it('should send the specified parentId as a query paramter', () => {
  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);

  //     const parentId = 'parent-123';
  //     subject.checkListExists('-', [], parentId).subscribe();

  //     const testRequest = httpTestingController.expectOne((req) => req.params.get('parentId') === parentId);
  //     testRequest.flush({});
  //   });

  //   it('should send all the specified categories as query parameters', () => {
  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);

  //     const categories = ['CategoryA', 'CategoryB'];
  //     subject.checkListExists('-', categories).subscribe();

  //     const testRequest = httpTestingController.expectOne((req) => {
  //       return categories.every((category) => req.params.getAll('categories').includes(category));
  //     });
  //     testRequest.flush({});
  //   });

  //   it('should return the result of the check', () => {
  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);

  //     const emits = [];
  //     subject.checkListExists('-', []).subscribe(exists => emits.push(exists));

  //     const testRequest = httpTestingController.expectOne((req) => req.method === 'GET');
  //     testRequest.flush(true);

  //     expect(emits[0]).toBe(true);
  //   });
  // });

  // describe('addContentList', () => {
  //   it('should call the specified URI with selected categories and contentList', () => {
  //     const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);

  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);
  //     const emits = [];
  //     subject
  //       .addContentList(['Electrical'], { parentId: 'id' } as ContentList)
  //       .subscribe((response) => emits.push(response));
  //     const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists`);
  //     testRequest.flush({ data: {} });

  //     expect(testRequest.request.method).toEqual('POST');
  //     expect(testRequest.request.body).toEqual({
  //       categories: ['Electrical'],
  //       parentId: 'id',
  //     });
  //   });
  // });

  // describe('getItem', () => {
  //   it('should call the specified URI with selected itemId', () => {
  //     const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);

  //     const item = {
  //       description: 'item-description',
  //       sourceIdentifier: 'item-id',
  //       itemProps: { prop: 'item-prop' },
  //       source: 'source',
  //       sourceName: 'source-name',
  //     };

  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);
  //     const emits = [];
  //     subject.getItem('itemId').subscribe((response) => emits.push(response));
  //     const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/items/itemId`);
  //     testRequest.flush(item);

  //     expect(testRequest.request.method).toEqual('GET');
  //     expect(emits[0]).toEqual(item);
  //   });
  // });

  describe('getItemsByIds', () => {
    it('should call the specified URI with selected items Ids', () => {
      const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);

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
      const subject = TestBed.inject(ContentListManagerService);
      const emits = [];
      subject.getItemsByIds(['itemId1', 'item2']).subscribe((response) => emits.push(response));
      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/items`);
      testRequest.flush(items);

      expect(testRequest.request.method).toEqual('POST');
      expect(emits[0]).toEqual(items);
    });
  });

  // describe('deleteItem', () => {
  //   it('should call the specified URI with selected listId and itemId', () => {
  //     const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);

  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);
  //     const emits = [];
  //     subject.deleteItem('listId', 'itemId').subscribe((response) => emits.push(response));
  //     const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/listId/items/itemId`);
  //     testRequest.flush({ data: {} });

  //     expect(testRequest.request.method).toEqual('DELETE');
  //     expect(testRequest.request.body).toBeNull();
  //   });
  // });

  // describe('deleteList', () => {
  //   it('should call the specified URI with selected listId', () => {
  //     const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);

  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);
  //     const emits = [];
  //     subject.deleteList('id').subscribe((response) => emits.push(response));
  //     const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/id`);
  //     testRequest.flush({ data: {} });

  //     expect(testRequest.request.method).toEqual('DELETE');
  //     expect(testRequest.request.body).toBeNull();
  //   });
  // });

  // describe('moveList', () => {
  //   it('should call the specified URI with selected listId and newParentId', () => {
  //     const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);

  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);
  //     const emits = [];
  //     subject.moveList('id', 'newId').subscribe((response) => emits.push(response));
  //     const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/id`);
  //     testRequest.flush({ data: {} });

  //     expect(testRequest.request.method).toEqual('PATCH');
  //     expect(testRequest.request.body).toEqual([{ op: 'replace', path: '/parentId', value: 'newId' }]);
  //   });
  // });

  // describe('renameList', () => {
  //   it('should call the specified URI with selected listId and newDescription', () => {
  //     const listManagementURI = TestBed.inject(LIST_MANAGER_BASE_URI);

  //     const httpTestingController = TestBed.inject(HttpTestingController);
  //     const subject = TestBed.inject(ContentListManagerService);
  //     const emits = [];
  //     subject.renameList('id', 'newDescription').subscribe((response) => emits.push(response));
  //     const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/id`);
  //     testRequest.flush({ data: {} });

  //     expect(testRequest.request.method).toEqual('PATCH');
  //     expect(testRequest.request.body).toEqual([{ op: 'replace', path: '/description', value: 'newDescription' }]);
  //   });
  // });
});

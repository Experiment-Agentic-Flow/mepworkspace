import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import { TrimbleContentListItem } from '../../models/trimble-content-list-item.model';
import { TrimbleContentExplorerService } from './trimble-content-explorer.service';

describe('TrimbleContentExplorerService', () => {
  let service: TrimbleContentExplorerService;
  let httpTestingController: HttpTestingController;
  let listManagementURI: string;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [
        TrimbleContentExplorerService,
        { provide: LIST_MANAGEMENT_BASE_URI, useFactory: () => 'http://contentlistmanager.service' },
      ],
    });
    service = TestBed.inject(TrimbleContentExplorerService);
    httpTestingController = TestBed.inject(HttpTestingController);
    listManagementURI = TestBed.inject(LIST_MANAGEMENT_BASE_URI);
  });

  it('should be created', () => {
    const contentListManagementService: TrimbleContentExplorerService = TestBed.inject(TrimbleContentExplorerService);
    expect(contentListManagementService).toBeTruthy();
  });

  describe('getExtendedData', () => {
    it('should get extendedData for provided ids', () => {
      const listId = 'testListId';
      const topazIds = ['id1', 'id2', 'id3'];
      const mockResponse = {
        items: [
          { id: 'id1', name: 'Item 1' },
          { id: 'id2', name: 'Item 2' },
          { id: 'id3', name: 'Item 3' },
        ],
      };

      const emits = [];
      service.getExtendedData(listId, topazIds).subscribe((items: TrimbleContentListItem[]) => emits.push(items));

      const req = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/items/${listId}/${Catalog.TopazComponent}?SourceIdentifiers=id1&SourceIdentifiers=id2&SourceIdentifiers=id3`
      );
      req.flush(mockResponse);

      expect(req.request.method).toBe('GET');
      expect(emits[0].length).toBe(3);
      expect(emits[0]).toEqual(mockResponse.items);
    });

    it('should return empty array when no extendedData was found for provided ids', () => {
      const listId = 'testListId';
      const topazIds = ['id1'];
      const mockResponse = {
        items: [],
      };

      const emits = [];
      service.getExtendedData(listId, topazIds).subscribe((items: TrimbleContentListItem[]) => emits.push(items));

      const req = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/items/${listId}/${Catalog.TopazComponent}?SourceIdentifiers=id1`
      );
      req.flush(mockResponse);

      expect(req.request.method).toBe('GET');
      expect(emits.length).toBe(1);
      expect(emits[0]).toEqual([]);
    });

    it(`should return empty list and don't make request when list with provided ids is empty`, () => {
      const listId = 'testListId';

      const emits = [];
      service.getExtendedData(listId, []).subscribe((items: TrimbleContentListItem[]) => emits.push(items));

      httpTestingController.expectNone(
        `${listManagementURI}/contentlist/items/${listId}/${Catalog.TopazComponent}?SourceIdentifiers=`
      );

      expect(emits[0].length).toBe(0);
      expect(emits[0]).toEqual([]);
    });
  });

  describe('getList', () => {
    it('should return the list', () => {
      const response = [{ id: '21757' }];
      const emits = [];

      service.getList().subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists?categories=TRIMBLE_LIBRARY`
      );
      testRequest.flush(response);

      expect(testRequest.request.method).toBe('GET');
      expect(emits[0]).toEqual({ id: '21757' });
    });
  });

  describe('createList', () => {
    it('should create the list', () => {
      const response = { id: '21757' };
      const emits = [];
      const expectedBody = {
        categories: ['TRIMBLE_LIBRARY'],
        description: 'Trimble Library',
        parentId: null,
      };

      service.createList().subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists`);
      testRequest.flush(response);

      expect(testRequest.request.method).toBe('POST');
      expect(testRequest.request.body).toEqual(expectedBody);
      expect(emits[0]).toEqual(response);
    });
  });

  describe('updateItem', () => {
    it('should replace the updatedProps of the item when only updatedItemProps are present', () => {
      const response: TrimbleContentListItem = {
        id: '21757',
        description: 'Trimble Library',
        itemProps: {
          netPrice: 5,
        },
        listId: '12345',
      };
      const emits = [];
      const listId = '12345';
      const itemId = '67890';
      const updatedItemProps = {
        netPrice: 5,
      };

      service.updateItem(listId, itemId, updatedItemProps, null).subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/${listId}/items/${itemId}`
      );
      testRequest.flush(response);

      expect(testRequest.request.method).toBe('PATCH');
      expect(testRequest.request.body).toEqual([{ op: 'replace', path: '/itemProps/netPrice', value: 5 }]);
      expect(emits[0]).toEqual(response);
    });

    it('should replace the updatedProps of the item and remove the deletedProps when both updatedItemProps and deletedProps are present', () => {
      const response: TrimbleContentListItem = {
        id: '21757',
        description: 'Trimble Library',
        itemProps: {
          netPrice: 5,
        },
        listId: '12345',
      };
      const emits = [];
      const listId = '12345';
      const itemId = '67890';
      const updatedItemProps = {
        netPrice: 5,
      };
      const deletedItemProps = {
        discountMultiplier: 2,
      };

      service
        .updateItem(listId, itemId, updatedItemProps, deletedItemProps)
        .subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/${listId}/items/${itemId}`
      );
      testRequest.flush(response);

      expect(testRequest.request.method).toBe('PATCH');
      expect(testRequest.request.body).toEqual([
        { op: 'replace', path: '/itemProps/netPrice', value: 5 },
        { op: 'remove', path: '/itemProps/discountMultiplier', value: 2 },
      ]);

      expect(emits[0]).toEqual(response);
    });

    it('should remove the deletedProps of the item when only deletedProps are present', () => {
      const response: TrimbleContentListItem = {
        id: '21757',
        description: 'Trimble Library',
        itemProps: {
          customLabor: 5,
        },
        listId: '12345',
      };
      const emits = [];
      const listId = '12345';
      const itemId = '67890';
     
      const deletedItemProps = {
        discountMultiplier: 5,
      };

      service
        .updateItem(listId, itemId, null, deletedItemProps)
        .subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/${listId}/items/${itemId}`
      );
      testRequest.flush(response);

      expect(testRequest.request.method).toBe('PATCH');
      expect(testRequest.request.body).toEqual([{ op: 'remove', path: '/itemProps/discountMultiplier', value: 5 }]);
      expect(emits[0]).toEqual(response);
    });
  });

  describe('createItem', () => {
    it('should create the item', () => {
      const response: TrimbleContentListItem = {
        id: '21757',
        description: 'Trimble Library',
        itemProps: {
          customLabor: 1,
        },
        listId: '12345',
      };
      const emits = [];
      const listId = '12345';
      const item = {
        description: 'test',
        itemProps: { customLabor: 1 },
      };

      service.createItem(listId, item).subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(`${listManagementURI}/contentlist/lists/${listId}/items`);
      testRequest.flush(response);

      expect(testRequest.request.method).toBe('POST');
      expect(testRequest.request.body).toEqual({
        source: 'TopazComponent',
        listId: '12345',
        description: 'test',
        itemProps: { customLabor: 1 },
      });
      expect(emits[0]).toEqual(response);
    });
  });

  describe('deleteItem', () => {
    it('should delete the item', () => {
      const response = true;
      const emits = [];
      const listId = '12345';
      const itemId = '67890';

      service.deleteItem(listId, itemId).subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/${listId}/items/${itemId}`
      );
      testRequest.flush(response);

      expect(testRequest.request.method).toBe('DELETE');
      expect(emits[0]).toEqual(response);
    });
  });
});

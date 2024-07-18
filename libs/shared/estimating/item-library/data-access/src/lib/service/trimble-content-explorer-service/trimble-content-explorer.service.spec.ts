import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import { TrimbleContentExplorerService } from './trimble-content-explorer.service';
import { TrimbleContentListItem } from '../../models/trimble-content-list-item.model';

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

  describe('loadExtendedData', () => {
    it('should return mock data', () => {
      const mockData: any[] = [
        {
          id: '1847526',
          topazId: '02df984d-8682-49b8-9843-39a74e42ece9', //cable 1
          discountMultiplier: 15,
          netPrice: 20,
          customLabor: 7,
        },
        {
          id: '85182',
          topazId: '3a3b872c-5035-492e-904d-36ea83d305b3', //cable 3
          discountMultiplier: 7,
          netPrice: 13,
          customLabor: 5,
        },
        {
          id: '82157523',
          topazId: '2f301701-4958-4fc8-b5b8-573673292218', //cable 6
          discountMultiplier: 90,
          netPrice: 354,
          customLabor: 19,
        },
        {
          id: '4715285',
          topazId: '1c1f837e-2d1e-474e-857e-6ca3887f34a7', //cable 10
          discountMultiplier: 30,
          netPrice: 90,
          customLabor: 80,
        },
        {
          id: '27410658',
          topazId: '38c488fa-bd0f-456a-a407-a674e3d7ca1d', //drilldown component group-> conduit System-> Conduit -> IMC Conduit 1
          discountMultiplier: 6,
          netPrice: 80,
          customLabor: 35,
        },
        {
          id: '841185217',
          topazId: '17cc458c-5b61-46dd-bcea-c0eeb01f9c90', //drilldown component group-> conduit System-> Conduit -> IMC Conduit 4
          discountMultiplier: 92,
          netPrice: 13,
          customLabor: 60,
        },
        {
          id: '1847526',
          topazId: '2adc6e9e-d5cf-4f99-9422-c5a3ecc1d1ae', //Manufacturer -> ABB -> Consumables 1
          discountMultiplier: 25,
          netPrice: 75,
          customLabor: 348,
        },
        {
          id: '1574368',
          topazId: '2d287a33-997b-450b-b255-f24c7d4550e2', //Manufacturer -> ABB -> Consumables 2
          discountMultiplier: 36,
          netPrice: 72,
          customLabor: 50,
        },
      ];
      const mockTopazIds = ['8428', '41516', '41648'];

      const emits = [];
      service.getExtendedData(mockTopazIds).subscribe((response) => emits.push(response));
      expect(emits[0]).toEqual(mockData);
    });
  });

  describe('getList', () => {
    it('should return the list', () => {
      const response = [{ id: '21757' }]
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

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists`
      );
      testRequest.flush(response);

      expect(testRequest.request.method).toBe('POST');
      expect(testRequest.request.body).toEqual(expectedBody);
      expect(emits[0]).toEqual(response);
    });
  });

  describe('updateItem', () => {
    it('should update the item', () => {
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
      const itemId = '67890';
      const updates = {
        customLabor: 5,
      };

      service.updateItem(listId, itemId, updates).subscribe((response) => emits.push(response));

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/${listId}/items/${itemId}`
      );
      testRequest.flush(response);

      expect(testRequest.request.method).toBe('PATCH');
      expect(testRequest.request.body).toEqual([{ op: 'replace', path: '/itemProps/customLabor', value: 5 }]);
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

      const testRequest = httpTestingController.expectOne(
        `${listManagementURI}/contentlist/lists/${listId}/items`
      );
      testRequest.flush(response);

      expect(testRequest.request.method).toBe('POST');
      expect(testRequest.request.body).toEqual({ source: 'TopazComponent', listId: '12345', description: 'test', itemProps: { customLabor: 1 } });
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

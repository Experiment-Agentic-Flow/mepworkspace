import { TestBed } from '@angular/core/testing';
import { QuantityTakeoffService } from './quantity-takeoff.service';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { StateService } from '../application-services/state.service';
import { BehaviorSubject, of } from 'rxjs';
import { provideMockStore } from '@ngrx/store/testing';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { MockService } from 'ng-mocks';
import {
  QuantityTakeoffItem,
  QuantityTakeoffItemType,
  ItemTypeCategory,
  ArchitecturalItemTypes,
  ElectricalItemTypes,
  MechanicalItemTypes,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Guid } from 'guid-typescript';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { ConnectFileItem } from '../models/connect-file-data.interface';
import { ChangeSetUpdateRequest } from '../models/change-set-details';

describe('QuantityTakeoffService', () => {
  let service: QuantityTakeoffService;
  const accessTokenValue = 'accessToken';
  const selectedEstimatedSubject = new BehaviorSubject<Estimate>(undefined);
  const estimateApiSpy: Partial<EstimatesApi> = {
    selectedEstimate$: selectedEstimatedSubject.asObservable(),
  };

  beforeEach(() => {
    const configStub = {};
    const stateServiceStub = MockService(StateService, {
      accessToken$: of(accessTokenValue),
    });

    TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        QuantityTakeoffService,
        { provide: QUANTITY_TAKEOFF_BASE_URI, useFactory: () => 'http://quantityTakeoff.service' },
        { provide: MepToastService, useFactory: () => MockService(MepToastService) },
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: EstimatesApi, useValue: estimateApiSpy },
        provideMockStore(),
      ],
    });
    service = TestBed.inject(QuantityTakeoffService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should return item types', () => {
    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    let result = service.getItemTypes();

    expect(result.length).toBe(13);
  });

  it('should make a service call to add takeoff item', () => {
    const newTakeoffItem = {
      id: Guid.create().toString(),
      estimateId: '1',
      itemDescription: 'item desc',
      itemType: QuantityTakeoffItemType.other,
    } as QuantityTakeoffItem;

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.addTakeoffItem(newTakeoffItem).subscribe();

    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/QuantityTakeoffItem`);
    expect(request.request.method).toEqual('POST');
    expect(request.request.body).toEqual(newTakeoffItem);
  });

  it('should make a service call to delete takeoff item', () => {
    const id = '1';
    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.deleteTakeoffItem(id).subscribe();

    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/QuantityTakeoffItem/${id}`);
    expect(request.request.method).toEqual('DELETE');
  });

  it('should make a service call to update takeoff item', () => {
    const estimateId = '1';
    const itemId = '2';

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.getModel3DIndicesAssociatedWithTakeoffItem(estimateId, itemId).subscribe();

    const request = httpTestingController.expectOne(
      `${quantityTakeoffURI}/QuantityTakeoffItem/3DModelElements?estimateId=1&itemId=2`
    );
    expect(request.request.method).toEqual('GET');
  });

  describe('publishTakeoffData', () => {
    it('should make a POST request to publishTakeoffData with correct body and params', () => {
      const connectFileItems = [
        { id: 'item1' } as ConnectFileItem,
        { id: 'item2' } as ConnectFileItem
      ];
      // The EstimatesApi mock returns 'undefined' for selectedEstimateId by default, so override it for this test
      const estimatesApi = TestBed.inject(EstimatesApi) as any;
      estimatesApi.selectedEstimateId = jest.fn().mockReturnValue('est123');

      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.publishTakeoffData(connectFileItems).subscribe();

      const req = httpTestingController.expectOne(
        r => r.url === `${quantityTakeoffURI}/takeoffItems/publishTakeoffData` && r.method === 'POST'
      );
      expect(req.request.body).toEqual(connectFileItems);
      expect(req.request.params.get('jobId')).toBe('est123');
      expect(req.request.method).toBe('POST');
      req.flush(true);
    });
  });

  it('should make a service call to insert/update takeoff item', () => {
    const takeoffItemUpdateRequest = {
      id: Guid.create().toString(),
      estimateId: '1',
      changeset: {
        fieldName: 'count',
        value: '3',
      },
    } as ChangeSetUpdateRequest;

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.updateTakeoffItem(takeoffItemUpdateRequest).subscribe();

    const request = httpTestingController.expectOne(`${quantityTakeoffURI}/Changeset/UpsertChangeset`);
    expect(request.request.method).toEqual('PUT');
    expect(request.request.body).toEqual(takeoffItemUpdateRequest);
  });

  it('should make a service call to get ChangeSets For Estimate', () => {
    const estimateId = '1';

    const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

    const service: QuantityTakeoffService = TestBed.inject(QuantityTakeoffService);
    service.getChangeSetsForEstimate(estimateId).subscribe();

    const request = httpTestingController.expectOne(
      `${quantityTakeoffURI}/Changeset/${estimateId}`
    );
    expect(request.request.method).toEqual('GET');
  });

  describe('getPsetDefinitions', () => {
    it('should make a GET request with the correct query parameters', () => {
      const mockConnectIds = ['id1', 'id2', 'id3'];
      const mockResponse = { data: 'mockData' };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getPsetDefinitions(mockConnectIds).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/connect3DModel/Properties?connectIds=id1&connectIds=id2&connectIds=id3`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse); // Respond with mock data
    });

    it('should handle an empty connectIds array', () => {
      const mockConnectIds: string[] = [];
      const mockResponse = { data: 'mockData' };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      service.getPsetDefinitions(mockConnectIds).subscribe((response) => {
        expect(response).toEqual(mockResponse);
      });

      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/connect3DModel/Properties`);
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse); // Respond with mock data
    });
  });

  describe('getActiveProperties', () => {
    it('should make a GET request with the correct URL', () => {
      const mockEstimateId = '12345';
      const mockResponse = {
        id: 'e5309a46-9ce4-a645-31f5-d77ae8be128b',
        activeProperties: {
          pSetName: 'Product',
          propertyName: 'Product Name',
          propertyType: 5,
        },
      };
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let actualResponse: any[];
      service.getActiveProperties(mockEstimateId).subscribe((response) => {
        actualResponse = response;
      });

      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/QuantityTakeoffItem/ActiveProperties/${mockEstimateId}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      expect(actualResponse).toEqual(mockResponse);
    });

    it('should return an empty array when no active properties are found', () => {
      const mockEstimateId = '12345';
      const mockResponse: any[] = [];
      const quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
      const httpTestingController: HttpTestingController = TestBed.inject(HttpTestingController);

      let actualResponse: any[];
      service.getActiveProperties(mockEstimateId).subscribe((response) => {
        actualResponse = response;
      });

      const req = httpTestingController.expectOne(
        `${quantityTakeoffURI}/QuantityTakeoffItem/ActiveProperties/${mockEstimateId}`
      );
      expect(req.request.method).toBe('GET');
      req.flush(mockResponse);

      expect(actualResponse).toEqual(mockResponse);
    });
  });

  describe('addManualTakeoffEntries', () => {
    let httpTestingController: HttpTestingController;
    let quantityTakeoffURI: string;
    let mockTakeoffData: ConnectFileItem[];

    beforeEach(() => {
      // Common test setup
      httpTestingController = TestBed.inject(HttpTestingController);
      quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

      // Common test data
      mockTakeoffData = [
        {
          id: 'item-1',
          itemDescription: 'Test Item 1',
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 2 },
          estimateId: 'mock-estimate-id',
        },
        {
          id: 'item-2',
          parentId: 'item-1',
          itemDescription: 'Test Item 1 (1)',
          itemType: 'Object',
          origin: 'Manual',
          count: { value: 2 },
          estimateId: 'mock-estimate-id',
        },
      ];
    });

    it('should post manual takeoff data and return boolean response', () => {
      // Arrange
      const expectedResponse = true;

      // Act
      let actualResponse: boolean | undefined;
      service.addManualTakeoffEntries(mockTakeoffData).subscribe((response) => {
        actualResponse = response;
      });

      // Assert
      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/ManualTakeoff`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(mockTakeoffData);

      // Complete the request with mock response
      req.flush(expectedResponse);

      // Verify the response
      expect(actualResponse).toBe(expectedResponse);
    });

    it('should handle API errors properly', () => {
      // Arrange
      const mockError = { status: 500, statusText: 'Internal Server Error' };

      // Act
      let actualError: any;
      service.addManualTakeoffEntries(mockTakeoffData).subscribe({
        next: () => fail('Expected error but got success response'),
        error: (error) => {
          actualError = error;
        },
      });

      // Assert
      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/ManualTakeoff`);
      expect(req.request.method).toBe('POST');

      // Simulate error response
      req.flush('Server error', mockError);

      // Verify error was handled
      expect(actualError).toBeDefined();
      expect(actualError.status).toBe(500);
    });
  });

  describe('deleteManualTakeoffEntry', () => {
    let httpTestingController: HttpTestingController;
    let quantityTakeoffURI: string;

    beforeEach(() => {
      httpTestingController = TestBed.inject(HttpTestingController);
      quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);
    });

    it('should delete manual takeoff entry and return boolean response', () => {
      // Arrange
      const manualTakeoffId = 'manual-takeoff-123';
      const expectedResponse = true;

      // Act
      let actualResponse: boolean | undefined;
      service.deleteManualTakeoffEntry(manualTakeoffId).subscribe((response) => {
        actualResponse = response;
      });

      // Assert
      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/ManualTakeoff/${manualTakeoffId}`);
      expect(req.request.method).toBe('DELETE');

      // Complete the request with mock response
      req.flush(expectedResponse);

      // Verify the response
      expect(actualResponse).toBe(expectedResponse);
    });

    it('should handle API errors properly', () => {
      // Arrange
      const manualTakeoffId = 'manual-takeoff-123';
      const mockError = { status: 404, statusText: 'Not Found' };

      // Act
      let actualError: any;
      service.deleteManualTakeoffEntry(manualTakeoffId).subscribe({
        next: () => fail('Expected error but got success response'),
        error: (error) => {
          actualError = error;
        },
      });

      // Assert
      const req = httpTestingController.expectOne(`${quantityTakeoffURI}/ManualTakeoff/${manualTakeoffId}`);
      expect(req.request.method).toBe('DELETE');

      // Simulate error response
      req.flush('Not found', mockError);

      // Verify error was handled
      expect(actualError).toBeDefined();
      expect(actualError.status).toBe(404);
    });
  });

  describe('getManualTakeoffData', () => {
  let httpTestingController: HttpTestingController;
  let quantityTakeoffURI: string;
  const estimateId = 'test-estimate-id';
  const emptyEstimateId = 'empty-estimate-id';
  let mockResponse: ConnectFileItem[];

  beforeEach(() => {
    // Common test setup
    httpTestingController = TestBed.inject(HttpTestingController);
    quantityTakeoffURI = TestBed.inject(QUANTITY_TAKEOFF_BASE_URI);

    // Common mock response data
    mockResponse = [
      {
        id: 'item-1',
        itemDescription: 'Red Maple - 30\'',
        itemType: 'Object',
        origin: 'Manual',
        count: { value: 2 },
        estimateId: 'test-estimate-id'
      },
      {
        id: 'item-2',
        parentId: 'item-1',
        itemDescription: 'Red Maple - 30\' (1)',
        itemType: 'Object',
        origin: 'Manual',
        count: { value: 2 },
        estimateId: 'test-estimate-id'
      }
    ];
  });

  it('should retrieve manual takeoff data for the specified estimate', () => {
    // Act
    let result: ConnectFileItem[] | undefined;
    service.getManualTakeoffEntries(estimateId).subscribe(data => {
      result = data;
    });

    // Assert
    const req = httpTestingController.expectOne(`${quantityTakeoffURI}/ManualTakeoff/${estimateId}`);
    expect(req.request.method).toBe('GET');
    
    // Complete the request with mock response
    req.flush(mockResponse);
    
    // Verify the response matches what was returned
    expect(result).toEqual(mockResponse);
  });

  it('should handle API errors when retrieving manual takeoff data', () => {
    // Arrange
    const mockError = { status: 404, statusText: 'Not Found' };

    // Act
    let actualError: any;
    service.getManualTakeoffEntries(estimateId).subscribe({
      next: () => fail('Expected error but got success response'),
      error: error => {
        actualError = error;
      }
    });

    // Assert
    const req = httpTestingController.expectOne(`${quantityTakeoffURI}/ManualTakeoff/${estimateId}`);
    expect(req.request.method).toBe('GET');
    
    // Simulate error response
    req.flush('Not found', mockError);
    
    // Verify error was handled
    expect(actualError).toBeDefined();
    expect(actualError.status).toBe(404);
  });
});

  describe('getItemTypesGrouped', () => {
    it('should return an array of 3 ItemTypeGroup objects', () => {
      // Act
      const result = service.getItemTypesGrouped();

      // Assert
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.length).toBe(3);
    });

    it('should return groups with Architectural, Electrical, and Mechanical categories in order', () => {
      // Act
      const result = service.getItemTypesGrouped();

      // Assert
      expect(result[0].category).toBe(ItemTypeCategory.Architectural);
      expect(result[1].category).toBe(ItemTypeCategory.Electrical);
      expect(result[2].category).toBe(ItemTypeCategory.Mechanical);
    });

    it('should return Architectural group with 12 item types', () => {
      // Act
      const result = service.getItemTypesGrouped();
      const architecturalGroup = result.find(g => g.category === ItemTypeCategory.Architectural);

      // Assert
      expect(architecturalGroup).toBeDefined();
      expect(architecturalGroup!.items.length).toBe(12);
    });

    it('should return Electrical group with 10 item types', () => {
      // Act
      const result = service.getItemTypesGrouped();
      const electricalGroup = result.find(g => g.category === ItemTypeCategory.Electrical);

      // Assert
      expect(electricalGroup).toBeDefined();
      expect(electricalGroup!.items.length).toBe(10);
    });

    it('should return Mechanical group with 17 item types', () => {
      // Act
      const result = service.getItemTypesGrouped();
      const mechanicalGroup = result.find(g => g.category === ItemTypeCategory.Mechanical);

      // Assert
      expect(mechanicalGroup).toBeDefined();
      expect(mechanicalGroup!.items.length).toBe(17);
    });

    it('should initialize all groups with expanded=true', () => {
      // Act
      const result = service.getItemTypesGrouped();

      // Assert
      result.forEach(group => {
        expect(group.expanded).toBe(true);
      });
    });

    it('should initialize all groups with selected=true', () => {
      // Act
      const result = service.getItemTypesGrouped();

      // Assert
      result.forEach(group => {
        expect(group.selected).toBe(true);
      });
    });

    it('should include translated categoryLabel for each group', () => {
      // Act
      const result = service.getItemTypesGrouped();

      // Assert
      result.forEach(group => {
        expect(group.categoryLabel).toBeDefined();
        expect(typeof group.categoryLabel).toBe('string');
        expect(group.categoryLabel.length).toBeGreaterThan(0);
      });
    });

    it('should include items with id and name properties', () => {
      // Act
      const result = service.getItemTypesGrouped();

      // Assert
      result.forEach(group => {
        group.items.forEach(item => {
          expect(item.id).toBeDefined();
          expect(typeof item.id).toBe('string');
          expect(item.name).toBeDefined();
          expect(typeof item.name).toBe('string');
        });
      });
    });

    it('should use translation keys for categoryLabel', () => {
      // Act
      const result = service.getItemTypesGrouped();

      // Assert - Verify translations are attempted for each category
      expect(result[0].categoryLabel).toContain(ItemTypeCategory.Architectural);
      expect(result[1].categoryLabel).toContain(ItemTypeCategory.Electrical);
      expect(result[2].categoryLabel).toContain(ItemTypeCategory.Mechanical);
    });

    it('should map all ArchitecturalItemTypes enum keys to items', () => {
      // Arrange
      const expectedKeys = Object.keys(ArchitecturalItemTypes);

      // Act
      const result = service.getItemTypesGrouped();
      const architecturalGroup = result.find(g => g.category === ItemTypeCategory.Architectural);
      const actualKeys = architecturalGroup!.items.map(item => item.id);

      // Assert
      expect(actualKeys).toEqual(expectedKeys);
    });

    it('should map all ElectricalItemTypes enum keys to items', () => {
      // Arrange
      const expectedKeys = Object.keys(ElectricalItemTypes);

      // Act
      const result = service.getItemTypesGrouped();
      const electricalGroup = result.find(g => g.category === ItemTypeCategory.Electrical);
      const actualKeys = electricalGroup!.items.map(item => item.id);

      // Assert
      expect(actualKeys).toEqual(expectedKeys);
    });

    it('should map all MechanicalItemTypes enum keys to items', () => {
      // Arrange
      const expectedKeys = Object.keys(MechanicalItemTypes);

      // Act
      const result = service.getItemTypesGrouped();
      const mechanicalGroup = result.find(g => g.category === ItemTypeCategory.Mechanical);
      const actualKeys = mechanicalGroup!.items.map(item => item.id);

      // Assert
      expect(actualKeys).toEqual(expectedKeys);
    });

    it('should use correct translation keys for item names', () => {
      // Act
      const result = service.getItemTypesGrouped();
      const firstGroup = result[0];
      const firstItem = firstGroup.items[0];

      // Assert - Name should contain the translation key pattern
      expect(firstItem.name).toContain(firstItem.id);
    });

    it('should create immutable group structure on each call', () => {
      // Act
      const result1 = service.getItemTypesGrouped();
      const result2 = service.getItemTypesGrouped();

      // Assert - Each call should create new instances
      expect(result1).not.toBe(result2);
      expect(result1[0]).not.toBe(result2[0]);
      expect(result1[0].items).not.toBe(result2[0].items);
    });
  });
});

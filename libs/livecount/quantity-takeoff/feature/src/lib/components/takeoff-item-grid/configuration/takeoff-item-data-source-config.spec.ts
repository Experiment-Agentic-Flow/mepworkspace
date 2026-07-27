import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffItemDataSourceConfig } from './takeoff-item-data-source-config';
import {
  OriginType,
  PropertyDetail,
  PropertyResetRequest,
  ArchitecturalItemTypes,
  PsetDefinition,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { of, Subject, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import {
  QuantityTakeoffService,
  QuantityTakeoffOPFSService,
  ConnectFileItem,
  QuantityTakeoffManagerFacade,
  CustomPropertiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import {} from '../../../constants/constants';
import { AdditionalPsets, Model3D, ProductPsetProperties, PropertyType } from '@hcworkspace/livecount/models/model';
import { Store } from '@ngrx/store';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';

describe('TakeoffItemDataSourceConfig', () => {
  let mockModelsApi: Partial<jest.Mocked<ModelsApi>>;
  let estimatesApi: jest.Mocked<Partial<EstimatesApi>>;

  const selectedRowsSignal = signal<ConnectFileItem[]>([]);

  let stateServiceStub = MockService(StateService, {
    userId$: of('1'),
  });

  const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
    updateTakeoffItem: jest.fn(() => of(true)),
  });

  const quantityTakeoffOPFSServiceStub = MockService(QuantityTakeoffOPFSService, {
    loadEstimateItems: jest.fn(),
    loadEstimateElementsByParentId: jest.fn(),
    updateEstimateItem: jest.fn(),
    updateEstimateElement: jest.fn(),
  });

  const quantityTakeoffManagerFacadeStub = MockService(QuantityTakeoffManagerFacade, {
    deleteQuantityTakeoffItem: jest.fn(),
    deleteManualTakeoff: jest.fn(),
    getFieldsToProject$: of([]),
    addTakeoffEntryResponse$: new Subject<{ isSuccess: boolean }>(),
    updateTakeoffEntryResponse$: new Subject<{ isSuccess: boolean }>(),
    updateTakeoffEntry: jest.fn(),
    takeoffManagerLoadedSuccess: jest.fn(),
    selectedRows: selectedRowsSignal,
  } as any);

  const storeMock = {
    dispatch: jest.fn(),
  };

  // Mock active properties for testing
  const mockActiveProperties = [
    {
      id: 'Product Name,Product',
      propertyName: ProductPsetProperties.ProductName,
      pSetName: AdditionalPsets.Product,
      propertyType: PropertyType.MassMeasure,
    },
    {
      id: 'Product Description,Product',
      propertyName: ProductPsetProperties.ProductDescription,
      pSetName: AdditionalPsets.Product,
      propertyType: PropertyType.VolumeMeasure,
    },
  ];
  estimatesApi = { selectedEstimate$: new Subject<Estimate>() };
  mockModelsApi = {
    models$: of(<Model3D[]>[
      {
        id: '12345',
        groupingDefinition: ['A', 'B'],
        activeProperties: [...mockActiveProperties],
      },
      {
        id: '67890',
        groupingDefinition: ['A'],
        activeProperties: [...mockActiveProperties],
      },
    ]),
  } as Partial<jest.Mocked<ModelsApi>>;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        TakeoffItemDataSourceConfig,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: QUANTITY_TAKEOFF_BASE_URI, useFactory: () => 'http://quantityTakeoff.service' },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: QuantityTakeoffOPFSService, useFactory: () => quantityTakeoffOPFSServiceStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacadeStub },
        { provide: Store, useValue: storeMock },
        { provide: ModelsApi, useValue: mockModelsApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        {
          provide: CustomPropertiesFacade,
          useValue: MockService(CustomPropertiesFacade, { customProperties: signal([]) }),
        },
      ],
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
    selectedRowsSignal.set([]);
  });

  describe('getDataSourceConfiguration', () => {
    let config: TakeoffItemDataSourceConfig;
    let opfsService: QuantityTakeoffOPFSService;
    const estimate = { id: 'estimate-123', measurementSystem: MeasurementSystem.MetricScale } as Estimate;

    beforeEach(() => {
      estimatesApi.selectedEstimate$ = of(estimate);
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(console, 'warn').mockImplementation(() => {});
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should return an empty DataSource with a warning if estimateId is not provided', () => {
      config[`selectedEstimateId`] = undefined; // Simulate no estimate ID
      const result = config.getDataSourceConfiguration();
      expect(console.warn).toHaveBeenCalledWith('getDataSourceConfiguration called without a valid estimate ID');
      expect(result).toBeDefined();
      expect(result.key()).toBe('id');
    });

    it('should use loadEstimateItems when parentId is not provided', async () => {
      const mockItems = [
        {
          id: '1',
          itemDescription: 'Item 1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product': 'YinYin',
        } as ConnectFileItem,
        {
          id: '2',
          itemDescription: 'Item 2',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 2 },
          'Product Name,Product': 'M_RPC Beetle',
        } as ConnectFileItem,
      ];
      (opfsService.loadEstimateItems as jest.Mock).mockReturnValue(of(mockItems));
      const dataSource = config.getDataSourceConfiguration();
      const result = await dataSource.load();
      expect(opfsService.loadEstimateItems).toHaveBeenCalledWith([]);
      expect(opfsService.loadEstimateElementsByParentId).not.toHaveBeenCalled();
      expect(result).toEqual(mockItems);
    });

    it('should use loadEstimateElementsByParentId when parentId is provided', async () => {
      const mockElements = [
        {
          id: '1',
          itemDescription: 'Item 1',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product': 'YinYin',
        } as ConnectFileItem,
        {
          id: '2',
          itemDescription: 'Item 2',
          itemType: ArchitecturalItemTypes.objectType,
          connectFileId: 'ref2',
          origin: OriginType.model3D,
          count: { value: 2 },
          'Product Name,Product': 'M_RPC Beetle',
        } as ConnectFileItem,
      ];
      (opfsService.loadEstimateElementsByParentId as jest.Mock).mockReturnValue(of(mockElements));
      const dataSource = config.getDataSourceConfiguration('parent-456');
      const result = await dataSource.load();
      expect(opfsService.loadEstimateElementsByParentId).toHaveBeenCalledWith('parent-456', []);
      expect(opfsService.loadEstimateItems).not.toHaveBeenCalled();
      expect(result).toEqual(mockElements);
    });

    it('should handle errors and return empty data', async () => {
      const error = new Error('API error');
      (opfsService.loadEstimateItems as jest.Mock).mockReturnValue(throwError(() => error));
      const dataSource = config.getDataSourceConfiguration();
      const result = await dataSource.load();
      expect(console.error).toHaveBeenCalledWith(
        'Failed to load takeoff items for estimate estimate-123:',
        expect.any(Error)
      );
      expect(result).toEqual([]);
    });

    it('should configure onChanged event handler to dispatch takeoffManagerLoadedSuccess', () => {
      const dataSource = config.getDataSourceConfiguration();
      if ((dataSource as any)._options?.onChanged) {
        (dataSource as any)._options.onChanged();
        expect(quantityTakeoffManagerFacadeStub.takeoffManagerLoadedSuccess).toHaveBeenCalled();
      }
    });

    it('should configure onChanged event handler to dispatch takeoffManagerLoadedSuccess with parentId', () => {
      const parentId = 'parent-id-1';
      const dataSource = config.getDataSourceConfiguration(parentId);
      if ((dataSource as any)._options?.onChanged) {
        (dataSource as any)._options.onChanged();
        expect(quantityTakeoffManagerFacadeStub.takeoffManagerLoadedSuccess).toHaveBeenCalledWith(parentId);
      }
    });

    it('should pass fieldsToProject to loadEstimateItems when available', async () => {
      const fields: (keyof ConnectFileItem)[] = ['id', 'itemType', 'origin'];
      config[`fieldsToProject`] = fields;

      (opfsService.loadEstimateItems as jest.Mock).mockReturnValue(of([]));
      const dataSource = config.getDataSourceConfiguration();
      await dataSource.load();

      expect(opfsService.loadEstimateItems).toHaveBeenCalledWith(fields);
    });

    it('should pass fieldsToProject to loadEstimateElementsByParentId when available', async () => {
      const fields: (keyof ConnectFileItem)[] = ['id', 'itemType', 'parentId'];
      config[`fieldsToProject`] = fields;

      (opfsService.loadEstimateElementsByParentId as jest.Mock).mockReturnValue(of([]));
      const dataSource = config.getDataSourceConfiguration('parent-456');
      await dataSource.load();

      expect(opfsService.loadEstimateElementsByParentId).toHaveBeenCalledWith('parent-456', fields);
    });
  });

  describe('DataSource update operations', () => {
    let config: TakeoffItemDataSourceConfig;
    let opfsService: QuantityTakeoffOPFSService;
    const parentId = 'parent-1';
    const itemId = 'item-1';
    const elementId = 'element-1';

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(console, 'error').mockImplementation(() => {});
      jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    describe('Item updates (no parent)', () => {
      let responseSubject: Subject<{ isSuccess: boolean }>;

      const mockItem = {
        id: itemId,
        itemDescription: 'Test Item',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        count: { value: 1, isManuallyEdited: false },
        length: { value: 10, isManuallyEdited: false },
      } as ConnectFileItem;

      beforeEach(() => {
        // Mock OPFS to return item
        jest.spyOn(opfsService, 'loadEstimateItems').mockReturnValue(of([mockItem]));

        // Setup response subject for update tests
        responseSubject = new Subject<{ isSuccess: boolean }>();
        quantityTakeoffManagerFacadeStub.updateTakeoffEntryResponse$ = responseSubject;
      });

      it('should update item property and dispatch action through facade', async () => {
        // Arrange
        jest.spyOn(quantityTakeoffManagerFacadeStub, 'updateTakeoffEntry');

        // Mock OPFS service to return the item
        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue({ ...mockItem });

        const ds = config.getDataSourceConfiguration();
        await ds.load();

        // Act - Update through public DataSource API
        const updatePromise = (ds as any).store().update(itemId, { count: { value: 5 } });

        // Emit success response in next event loop cycle to allow firstValueFrom to subscribe
        await new Promise((resolve) => setTimeout(resolve, 0));
        responseSubject.next({ isSuccess: true });

        const result = await updatePromise;

        // Assert - Verify action dispatched and success returned
        expect(quantityTakeoffManagerFacadeStub.updateTakeoffEntry).toHaveBeenCalledWith(
          expect.objectContaining({
            id: itemId,
            count: expect.objectContaining({ value: 5, isManuallyEdited: true }),
          }),
          'count',
          undefined
        );
        expect(result).toBe(true);
      });

      it('should create new PropertyDetail for custom property on 3D model item', async () => {
        // Arrange
        jest.spyOn(quantityTakeoffManagerFacadeStub, 'updateTakeoffEntry');

        // Mock item WITHOUT the custom property but WITH jobModelId
        const mockItemWithoutCustomProperty = {
          id: itemId,
          itemDescription: 'Test Item',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          jobModelId: 'model-123',
          count: { value: 1, isManuallyEdited: false } as PropertyDetail,
          length: { value: 10, isManuallyEdited: false } as PropertyDetail,
          // NOTE: netSurfaceArea_model-123 does NOT exist on this item
        } as ConnectFileItem;

        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(mockItemWithoutCustomProperty);

        // Mock modelsList to resolve property type
        config['modelsList'] = [
          {
            id: 'model-123',
            activeProperties: [
              {
                propertyName: 'netSurfaceArea',
                pSetName: 'Trimble Connect Quantity Data',
                propertyType: PropertyType.AreaMeasure,
              },
            ],
          } as Model3D,
        ];

        const ds = config.getDataSourceConfiguration();
        await ds.load();

        // Act - Update custom property that doesn't exist yet
        const updatePromise = (ds as any).store().update(itemId, { 'netSurfaceArea_model-123': { value: 50 } });

        // Emit success response
        await new Promise((resolve) => setTimeout(resolve, 0));
        responseSubject.next({ isSuccess: true });

        const result = await updatePromise;

        // Assert - Verify new PropertyDetail was created with isManuallyEdited=true for 3D items
        expect(quantityTakeoffManagerFacadeStub.updateTakeoffEntry).toHaveBeenCalledWith(
          expect.objectContaining({
            id: itemId,
            'netSurfaceArea_model-123': expect.objectContaining({
              value: 50,
              isManuallyEdited: true, // For 3D model items, new properties are manually edited
              propertyType: PropertyType.AreaMeasure,
            }),
          }),
          'netSurfaceArea_model-123',
          undefined
        );
        expect(result).toBe(true);
      });

      it('should create new PropertyDetail for custom property on manual item', async () => {
        // Arrange
        jest.spyOn(quantityTakeoffManagerFacadeStub, 'updateTakeoffEntry');

        // Mock manual item WITHOUT the custom property but WITH jobModelId
        const mockManualItemWithoutCustomProperty = {
          id: itemId,
          itemDescription: 'Manual Test Item',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          jobModelId: 'model-123',
          count: { value: 1, isManuallyEdited: false } as PropertyDetail,
          length: { value: 10, isManuallyEdited: false } as PropertyDetail,
          // NOTE: netVolume_model-123 does NOT exist on this item
        } as ConnectFileItem;

        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(mockManualItemWithoutCustomProperty);

        // Mock modelsList to resolve property type
        config['modelsList'] = [
          {
            id: 'model-123',
            activeProperties: [
              {
                propertyName: 'netVolume',
                pSetName: 'Trimble Connect Quantity Data',
                propertyType: PropertyType.VolumeMeasure,
              },
            ],
          } as Model3D,
        ];

        const ds = config.getDataSourceConfiguration();
        await ds.load();

        // Act - Update custom property on manual item that doesn't exist yet
        const updatePromise = (ds as any).store().update(itemId, { 'netVolume_model-123': { value: 25 } });

        // Emit success response
        await new Promise((resolve) => setTimeout(resolve, 0));
        responseSubject.next({ isSuccess: true });

        const result = await updatePromise;

        // Assert - Verify new PropertyDetail was created with isManuallyEdited=false for manual items
        expect(quantityTakeoffManagerFacadeStub.updateTakeoffEntry).toHaveBeenCalledWith(
          expect.objectContaining({
            id: itemId,
            'netVolume_model-123': expect.objectContaining({
              value: 25,
              isManuallyEdited: false, // For manual items, new properties don't have restore concept
              propertyType: PropertyType.VolumeMeasure,
            }),
          }),
          'netVolume_model-123',
          undefined
        );
        expect(result).toBe(true);
      });

      it('should return true when property name matches a custom property id', () => {
        // Arrange
        const customPropertiesFacade = TestBed.inject(CustomPropertiesFacade);
        jest
          .spyOn(customPropertiesFacade, 'customProperties')
          .mockReturnValue([
            { id: 'custom-color', propertyType: PropertyType.StringValue } as PsetDefinition,
            { id: 'custom-size', propertyType: PropertyType.LengthMeasure } as PsetDefinition,
          ]);

        // Act
        const result = config['isCustomProperty']('custom-color');

        // Assert
        expect(result).toBe(true);
      });
    });

    describe('Element updates (with parent)', () => {
      let responseSubject: Subject<{ isSuccess: boolean }>;

      const mockParent = {
        id: parentId,
        itemDescription: 'Parent Item',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        count: { value: 10, isManuallyEdited: false },
        length: { value: 100, isManuallyEdited: false },
      } as ConnectFileItem;

      const mockElement = {
        id: elementId,
        parentId,
        itemDescription: 'Element 1',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        count: { value: 3, isManuallyEdited: false },
        length: { value: 30, isManuallyEdited: false },
      } as ConnectFileItem;

      beforeEach(() => {
        // Mock OPFS to return elements
        jest.spyOn(opfsService, 'loadEstimateElementsByParentId').mockReturnValue(of([mockElement]));

        // Mock parent retrieval and recomputation
        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue({ ...mockParent });
        jest.spyOn(opfsService, 'recomputeItemProperties').mockReturnValue(
          of({
            propertyValues: { count: 8, length: 80 },
          })
        );

        // Setup response subject for update tests
        responseSubject = new Subject<{ isSuccess: boolean }>();
        quantityTakeoffManagerFacadeStub.updateTakeoffEntryResponse$ = responseSubject;
      });

      it('should update element and compute parent aggregation for PropertyDetail fields', async () => {
        // Arrange
        jest.spyOn(quantityTakeoffManagerFacadeStub, 'updateTakeoffEntry');

        // Mock OPFS service to return element
        jest.spyOn(opfsService, 'getEstimateElementById').mockResolvedValue({ ...mockElement });

        const ds = config.getDataSourceConfiguration(parentId);
        await ds.load();

        // Act - Update element's count (PropertyDetail)
        const updatePromise = (ds as any).store().update(elementId, { count: { value: 8 } });

        // Emit success response in next event loop cycle to allow firstValueFrom to subscribe
        await new Promise((resolve) => setTimeout(resolve, 0));
        responseSubject.next({ isSuccess: true });

        const result = await updatePromise;

        // Assert - Verify both element and parent passed to facade
        expect(quantityTakeoffManagerFacadeStub.updateTakeoffEntry).toHaveBeenCalledWith(
          expect.objectContaining({
            id: elementId,
            count: expect.objectContaining({ value: 8, isManuallyEdited: true }),
          }),
          'count',
          expect.objectContaining({
            id: parentId,
            count: expect.objectContaining({ value: 8 }),
          })
        );
        expect(result).toBe(true);
      });

      it('should update element without parent aggregation for primitive fields', async () => {
        // Arrange
        jest.spyOn(quantityTakeoffManagerFacadeStub, 'updateTakeoffEntry');

        // Mock OPFS service to return element
        jest.spyOn(opfsService, 'getEstimateElementById').mockResolvedValue({ ...mockElement });

        const ds = config.getDataSourceConfiguration(parentId);
        await ds.load();

        // Act - Update primitive field (itemDescription)
        const updatePromise = (ds as any).store().update(elementId, { itemDescription: 'Updated Description' });

        // Emit success response in next event loop cycle to allow firstValueFrom to subscribe
        await new Promise((resolve) => setTimeout(resolve, 0));
        responseSubject.next({ isSuccess: true });

        const result = await updatePromise;

        // Assert - No parent passed for primitive fields
        expect(quantityTakeoffManagerFacadeStub.updateTakeoffEntry).toHaveBeenCalledWith(
          expect.objectContaining({
            id: elementId,
            itemDescription: 'Updated Description',
          }),
          'itemDescription',
          undefined // No parent for primitive fields
        );
        expect(result).toBe(true);
      });

      it('should handle missing parent gracefully during element update', async () => {
        // Arrange
        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(undefined);
        jest.spyOn(quantityTakeoffManagerFacadeStub, 'updateTakeoffEntry');

        // Mock OPFS service to return element
        jest.spyOn(opfsService, 'getEstimateElementById').mockResolvedValue({ ...mockElement });

        const ds = config.getDataSourceConfiguration(parentId);
        await ds.load();

        // Act
        const updatePromise = (ds as any).store().update(elementId, { count: { value: 5 } });

        // Emit success response in next event loop cycle to allow firstValueFrom to subscribe
        await new Promise((resolve) => setTimeout(resolve, 0));
        responseSubject.next({ isSuccess: true });

        const result = await updatePromise;

        // Assert - Update proceeds without parent
        expect(console.warn).toHaveBeenCalledWith(
          expect.stringContaining('not found for updating after element change')
        );
        expect(quantityTakeoffManagerFacadeStub.updateTakeoffEntry).toHaveBeenCalledWith(
          expect.anything(),
          'count',
          undefined
        );
        expect(result).toBe(true);
      });
    });

    describe('Error handling', () => {
      it('should handle facade errors gracefully', async () => {
        // Arrange
        const mockItem = { id: itemId, count: { value: 1 } } as ConnectFileItem;
        jest.spyOn(opfsService, 'loadEstimateItems').mockReturnValue(of([mockItem]));

        // Simulate facade throwing error
        quantityTakeoffManagerFacadeStub.updateTakeoffEntryResponse$ = throwError(() => new Error('Facade error'));

        // Mock OPFS service to return the item
        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue({ ...mockItem });

        const ds = config.getDataSourceConfiguration();
        await ds.load();

        // Act & Assert - Error should propagate
        await expect((ds as any).store().update(itemId, { count: { value: 5 } })).rejects.toThrow('Facade error');
      });
    });
  });

  describe('handleGridInsert', () => {
    let config: TakeoffItemDataSourceConfig;
    let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
    let opfsService: QuantityTakeoffOPFSService;
    const estimateId = 'estimate-123';

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);
      config['selectedEstimateId'] = estimateId;

      jest.spyOn(quantityTakeoffManagerFacade, 'addTakeoffEntry');
      jest.spyOn(console, 'error').mockImplementation(() => {});
      jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    describe('Creating new parent item with first element', () => {
      it('should create parent item and first element with correct structure and IDs', async () => {
        // Arrange
        const rowData = {
          estimateId, // Set by onInitNewRow in component
          itemDescription: 'New Manual Item',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: { value: 5 },
          length: { value: 10.5 },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        const result = await (ds as any).store().insert(rowData);

        // Assert - Verify both parent and element created
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        expect(callArgs).toHaveLength(2);

        const [parentItem, childElement] = callArgs;

        // Verify parent item structure
        expect(parentItem).toMatchObject({
          id: expect.any(String),
          estimateId,
          itemDescription: 'New Manual Item',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: { value: 5 },
          length: { value: 10.5 },
        });
        expect(parentItem.parentId).toBeUndefined();

        // Verify child element structure
        expect(childElement).toMatchObject({
          id: expect.any(String),
          estimateId,
          itemDescription: 'New Manual Item (1)',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: { value: 5 },
          length: { value: 10.5 },
          parentId: parentItem.id,
        });

        // Verify unique IDs
        expect(parentItem.id).not.toBe(childElement.id);

        // Verify returned item is the parent
        expect(result).toMatchObject({
          itemDescription: 'New Manual Item',
        });
        expect(result.parentId).toBeUndefined();
      });

      it('should strip metadata from parent properties and preserve value only for non-model properties', async () => {
        // Arrange - Properties with rich metadata that should be stripped for parent
        const rowData = {
          estimateId, // Set by onInitNewRow in component
          itemDescription: 'Test Item',
          count: { value: 3, hasAnnotation: false, annotationId: null, quantityTakeoffId: 'qtf-456' },
          length: { value: 15, quantityTakeoffId: 'qtf-123', pendingAnnotation: true },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Parent should have value, propertyType, and unit (metadata stripped)
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const parentItem = callArgs[0];

        // 'count'/'length' have no model ID suffix, so propertyType can't be resolved
        // â€” normalization strips to value only (no enrichment)
        expect(parentItem.count).toEqual({ value: 3 });
        expect(parentItem.count.hasAnnotation).toBeUndefined();
        expect(parentItem.count.annotationId).toBeUndefined();
        expect(parentItem.count.quantityTakeoffId).toBeUndefined();

        expect(parentItem.length).toEqual({ value: 15 });
        expect(parentItem.length.quantityTakeoffId).toBeUndefined();
        expect(parentItem.length.pendingAnnotation).toBeUndefined();
      });

      it('should set sourceFileId on parent item when element has drawing annotation', async () => {
        // Arrange - element has an annotation property (annotationId + drawingId)
        const rowData = {
          estimateId,
          itemDescription: 'Drawing-linked Item',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: { value: 1, annotationId: 'ann-1', drawingId: 'drawing-file-123' },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - sourceFileId is set directly from resolveParentSourceFileId
        const entriesToCreate = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const [parentItem] = entriesToCreate;
        expect(parentItem.sourceFileId).toEqual('drawing-file-123');
      });

      it('should not set sourceFileId on parent item when element has no drawing annotation', async () => {
        // Arrange - element with no drawing annotation
        const rowData = {
          estimateId,
          itemDescription: 'item without drawing',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: { value: 1 },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - sourceFileId is not set when no annotation exists
        const entriesToCreate = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const [parentItem] = entriesToCreate;
        expect(parentItem.sourceFileId).toEqual('');
      });
    });

    describe('Creating child element for existing parent', () => {
      const parentId = 'parent-123';
      const mockParentItem = {
        id: parentId,
        itemDescription: 'Parent Item',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        estimateId,
        jobModelId: '12345', // Add jobModelId for property type resolution
        count: { value: 10, propertyType: PropertyType.IntValue },
        length: { value: 20.5, propertyType: PropertyType.LengthMeasure },
        'Product Name,Product': { value: 'Widget', propertyType: PropertyType.StringValue },
      } as ConnectFileItem;

      beforeEach(() => {
        // Mock OPFS service to return parent
        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(mockParentItem);

        // Mock modelsList to include property definitions for the parent's jobModelId
        config['modelsList'] = [
          {
            id: '12345', // Match mockParentItem.jobModelId
            activeProperties: [
              { propertyName: 'count', pSetName: 'Qto', propertyType: PropertyType.IntValue },
              { propertyName: 'length', pSetName: 'Qto', propertyType: PropertyType.LengthMeasure },
              { propertyName: 'Product Name', pSetName: 'Product', propertyType: PropertyType.StringValue },
            ],
          } as Model3D,
        ];

        // Mock OPFS services
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(
          of([
            {
              id: 'element-1',
              parentId,
              itemType: ArchitecturalItemTypes.objectType,
              origin: OriginType.model3D,
              count_12345: { value: 10 },
              length_12345: { value: 20.5 },
            } as ConnectFileItem,
          ])
        );
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties').mockReturnValue(
          of({
            propertyValues: {
              count_12345: 13,
              length_12345: 25.5,
            },
          })
        );
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItems').mockResolvedValue(true);
      });

      it('should create child element for existing 3D parent item', async () => {
        // Arrange
        const rowData = {
          estimateId, // Set by onInitNewRow in component
          parentId,
          itemDescription: 'New Element',
          count_12345: { value: 3 },
          length_12345: { value: 5 },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        const result = await (ds as any).store().insert(rowData);

        // Assert - Verify both entriesToCreate and parentToUpdate parameters
        const [entriesToCreate, parentToUpdate] = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock
          .calls[0];

        // Verify only one element in entriesToCreate (3D items send only element to API)
        expect(entriesToCreate).toHaveLength(1);
        expect(entriesToCreate[0]).toMatchObject({
          id: expect.any(String),
          parentId,
          itemDescription: 'New Element',
          jobModelId: '12345', // Copied from parent
          count_12345: { value: 3, propertyType: PropertyType.IntValue, unit: '' },
          length_12345: { value: 5, propertyType: PropertyType.LengthMeasure, unit: 'm' },
          estimateId,
        });

        // Verify parentToUpdate contains recomputed parent
        expect(parentToUpdate).toMatchObject({
          id: parentId,
          count_12345: expect.objectContaining({ value: 13 }), // Recomputed
          length_12345: expect.objectContaining({ value: 25.5 }), // Recomputed
        });

        // Verify returned item is the element
        expect(result).toMatchObject({
          itemDescription: 'New Element',
          parentId,
        });
      });

      it('should normalize element properties to preserve all existing properties and add propertyType and unit', async () => {
        // Arrange - Element with rich metadata that should be preserved
        const rowData = {
          estimateId, // Set by onInitNewRow in component
          parentId,
          count_12345: {
            value: 7,
            hasAnnotation: true,
            annotationId: 'ann-1',
            quantityTakeoffId: 'qtf-789',
            pendingAnnotation: false,
          },
          length_12345: { value: 12, hasAnnotation: false, drawingId: 'dwg-1' },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Element should preserve ALL properties and add propertyType + unit
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const element = callArgs[0];

        expect(element['count_12345']).toEqual({
          value: 7,
          hasAnnotation: true,
          annotationId: 'ann-1',
          quantityTakeoffId: 'qtf-789',
          pendingAnnotation: false,
          propertyType: PropertyType.IntValue, // Should match from modelsList
          unit: '', // IntValue has no unit
        });

        expect(element['length_12345']).toEqual({
          value: 12,
          hasAnnotation: false,
          drawingId: 'dwg-1',
          propertyType: PropertyType.LengthMeasure, // Should match from modelsList
          unit: 'm', // Metric length unit
        });
      });

      it('should update parent item properties during element insertion (not persisted until effect)', async () => {
        // Arrange
        const rowData = {
          estimateId, // Set by onInitNewRow in component
          parentId,
          count_12345: { value: 3 },
          length_12345: { value: 5 },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Parent properties should be recomputed
        expect(quantityTakeoffOPFSServiceStub.loadEstimateElementsByParentId).toHaveBeenCalledWith(parentId);
        expect(quantityTakeoffOPFSServiceStub.recomputeItemProperties).toHaveBeenCalled();

        // Verify the recomputed parent is passed to addTakeoffEntry (will be persisted by effect)
        const [entriesToCreate, parentToUpdate] = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock
          .calls[0];
        expect(parentToUpdate).toMatchObject({
          id: parentId,
          count_12345: expect.objectContaining({ value: 13 }),
          length_12345: expect.objectContaining({ value: 25.5 }),
        });

        // BUT parent should NOT be persisted to OPFS yet (deferred to effect after API success)
        expect(quantityTakeoffOPFSServiceStub.replaceEstimateItems).not.toHaveBeenCalled();
      });

      it('should handle parent item not found gracefully', async () => {
        // Arrange
        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(undefined);

        const rowData = {
          estimateId, // Set by onInitNewRow in component
          parentId: 'non-existent-parent',
          count: { value: 1 },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Verify both parameters to addTakeoffEntry
        const [entriesToCreate, parentToUpdate] = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock
          .calls[0];

        // Element created without jobModelId (parent not found)
        expect(entriesToCreate).toHaveLength(1);
        expect(entriesToCreate[0]).toMatchObject({
          parentId: 'non-existent-parent',
          count: expect.any(Object),
        });
        expect(entriesToCreate[0].jobModelId).toBeUndefined();

        // No parent to update (parent not found)
        expect(parentToUpdate).toBeUndefined();
      });

      it('should not persist parent during insertion (deferred to effect after API success)', async () => {
        // Arrange - Even if we mock replaceEstimateItems to return false, it shouldn't be called
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItems').mockResolvedValue(false);

        const rowData = {
          estimateId, // Set by onInitNewRow in component
          parentId,
          count: { value: 3 },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Element created and parent passed for later persistence
        expect(quantityTakeoffManagerFacade.addTakeoffEntry).toHaveBeenCalled();

        // Parent persistence is deferred to effect, so replaceEstimateItems should NOT be called
        expect(quantityTakeoffOPFSServiceStub.replaceEstimateItems).not.toHaveBeenCalled();

        // No error should be logged since we're not trying to persist yet
        expect(console.error).not.toHaveBeenCalled();
      });
    });

    describe('Edge cases and error handling', () => {
      it('should handle empty row data gracefully', async () => {
        // Arrange
        const rowData = {
          estimateId, // Set by onInitNewRow in component
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        const result = await (ds as any).store().insert(rowData);

        // Assert - Should create valid items with minimal data
        expect(quantityTakeoffManagerFacade.addTakeoffEntry).toHaveBeenCalled();
        expect(result).toBeDefined();
      });

      it('should preserve estimateId in all created items', async () => {
        // Arrange
        const rowData = {
          estimateId, // Set by onInitNewRow in component
          itemDescription: 'Test',
          parentId: 'parent-1',
        };

        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue({
          id: 'parent-1',
          estimateId,
        } as ConnectFileItem);

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        callArgs.forEach((item: ConnectFileItem) => {
          expect(item.estimateId).toBe(estimateId);
        });
      });

      it('should handle complex nested property structures', async () => {
        // Arrange - Parent item with complex property objects
        const rowData = {
          estimateId, // Set by onInitNewRow in component
          itemDescription: 'Complex Item',
          count: {
            value: 5,
            hasAnnotation: true,
            annotationId: 'ann-123',
            quantityTakeoffId: 'qtf-456',
            pendingAnnotation: false,
          },
          customProperty: {
            value: 'custom',
            metadata: { key: 'value' },
            additionalInfo: 'extra',
          },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Should normalize to value only for parent (strip all other properties)
        // 'count'/'customProperty' have no model ID, so no propertyType/unit enrichment
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const parentItem = callArgs[0];

        expect(parentItem.count).toEqual({ value: 5 });
        expect(parentItem.count.hasAnnotation).toBeUndefined();
        expect(parentItem.count.annotationId).toBeUndefined();

        expect(parentItem.customProperty).toEqual({ value: 'custom' });
        expect(parentItem.customProperty.metadata).toBeUndefined();
        expect(parentItem.customProperty.additionalInfo).toBeUndefined();
      });
    });

    describe('Property type resolution', () => {
      beforeEach(() => {
        // Setup models list for property type tests
        config['modelsList'] = [
          {
            id: 'model-1',
            activeProperties: [
              { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
              { propertyName: 'Area', pSetName: 'Dimensions', propertyType: PropertyType.AreaMeasure },
              { propertyName: 'Name', pSetName: 'Product', propertyType: PropertyType.StringValue },
              { propertyName: 'Height', pSetName: null, propertyType: PropertyType.LengthMeasure }, // Property without pSetName
            ],
          } as Model3D,
          {
            id: 'model-2',
            activeProperties: [
              { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            ],
          } as Model3D,
        ];
      });

      it('should resolve property types for properties with propertyName,pSetName_jobModelId format when creating element', async () => {
        // Arrange
        const mockParent = {
          id: 'parent-1',
          jobModelId: 'model-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          'Length,Dimensions': { value: 10, propertyType: PropertyType.LengthMeasure },
          'Name,Product': { value: 'Widget', propertyType: PropertyType.StringValue },
        } as ConnectFileItem;

        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest
          .spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
          .mockReturnValue(of({ propertyValues: {} }));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItems').mockResolvedValue(true);

        const rowData = {
          estimateId,
          parentId: 'parent-1',
          'Area,Dimensions_model-1': { value: 25, hasAnnotation: false },
          'Length,Dimensions_model-1': { value: 100, annotationId: 'ann-1' },
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Property types should be resolved from jobModelId in property key
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const element = callArgs[0];

        expect(element['Area,Dimensions_model-1']).toEqual({
          value: 25,
          hasAnnotation: false,
          propertyType: PropertyType.AreaMeasure, // Resolved from model-1
          unit: 'm²', // Metric area unit
        });

        expect(element['Length,Dimensions_model-1']).toEqual({
          value: 100,
          annotationId: 'ann-1',
          propertyType: PropertyType.LengthMeasure, // Resolved from model-1
          unit: 'm', // Metric length unit
        });
      });

      it('should resolve property types for properties without pSetName (propertyName_jobModelId format)', async () => {
        // Arrange
        const mockParent = {
          id: 'parent-1',
          jobModelId: 'model-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
        } as ConnectFileItem;

        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest
          .spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
          .mockReturnValue(of({ propertyValues: {} }));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItems').mockResolvedValue(true);

        const rowData = {
          estimateId,
          parentId: 'parent-1',
          'Height_model-1': { value: 50 }, // Property without pSetName
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const element = callArgs[0];

        expect(element['Height_model-1']).toEqual({
          value: 50,
          propertyType: PropertyType.LengthMeasure, // Resolved without pSetName
          unit: 'm', // Metric length unit
        });
      });

      it('should resolve property types for manual items using jobModelId from property key', async () => {
        // This tests the original bug: manual items don't have jobModelId on item object,
        // but the property key contains it, so we extract it from there

        // Arrange - Manual parent item (no jobModelId on item)
        const mockParent = {
          id: 'manual-parent-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          // Note: No jobModelId property on manual items
        } as ConnectFileItem;

        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest
          .spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
          .mockReturnValue(of({ propertyValues: {} }));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItems').mockResolvedValue(true);

        const rowData = {
          estimateId,
          parentId: 'manual-parent-1',
          'Length,Dimensions_model-1': { value: 15 },
          'Width,Dimensions_model-2': { value: 8 }, // Property from different model
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Property types resolved even though item doesn't have jobModelId
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const element = callArgs[0];

        expect(element['Length,Dimensions_model-1']).toEqual({
          value: 15,
          propertyType: PropertyType.LengthMeasure, // Resolved from model-1 in key
          unit: 'm', // Metric length unit
        });

        expect(element['Width,Dimensions_model-2']).toEqual({
          value: 8,
          propertyType: PropertyType.LengthMeasure, // Resolved from model-2 in key
          unit: 'm', // Metric length unit
        });
      });

      it('should handle properties with unknown jobModelId gracefully', async () => {
        // Arrange
        const mockParent = {
          id: 'parent-1',
          jobModelId: 'model-1',
        } as ConnectFileItem;

        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest
          .spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
          .mockReturnValue(of({ propertyValues: {} }));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItems').mockResolvedValue(true);

        const rowData = {
          estimateId,
          parentId: 'parent-1',
          'SomeProperty,Set_unknown-model': { value: 42 }, // Model ID not in modelsList
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Should preserve property as-is when propertyType can't be resolved
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const element = callArgs[0];

        expect(element['SomeProperty,Set_unknown-model']).toEqual({
          value: 42, // Kept as-is â€” no enrichment when propertyType is unresolvable
        });
      });

      it('should convert string values to numbers for quantitative properties (manual element added under a 3D item)', async () => {
        // Arrange - reproduces the bug where DevExtreme hands back a string for a number-typed
        // column when the property wasn't previously present on the row (e.g. a new manual
        // element added under a 3D item, with a value entered for a property other rows lack).
        const mockParent = {
          id: 'parent-1',
          jobModelId: 'model-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
        } as ConnectFileItem;

        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest
          .spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
          .mockReturnValue(of({ propertyValues: {} }));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItems').mockResolvedValue(true);

        const rowData = {
          estimateId,
          parentId: 'parent-1',
          origin: OriginType.manual,
          'Length,Dimensions_model-1': { value: '25' }, // string value, as DevExtreme may return
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - value converted to a real number, not left as a string
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const element = callArgs[0];

        expect(element['Length,Dimensions_model-1'].value).toBe(25);
        expect(typeof element['Length,Dimensions_model-1'].value).toBe('number');
      });

      it('should convert string values to numbers when updating an element with a quantitative property it did not previously have', async () => {
        // Arrange - reproduces the bug for editing (not just inserting): another row didn't
        // previously have this quantitative property, so updateNonPrimitiveProperty takes the
        // "create new PropertyDetail" branch, which must still convert the incoming string value.
        const elementWithoutProperty = {
          id: 'element-1',
          parentId: 'parent-1',
          jobModelId: 'model-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
        } as ConnectFileItem;

        jest.spyOn(opfsService, 'getEstimateElementById').mockResolvedValue({ ...elementWithoutProperty });
        jest.spyOn(opfsService, 'getEstimateItemById').mockResolvedValue(undefined);
        jest.spyOn(quantityTakeoffManagerFacadeStub, 'updateTakeoffEntry');
        const responseSubject = new Subject<{ isSuccess: boolean }>();
        quantityTakeoffManagerFacadeStub.updateTakeoffEntryResponse$ = responseSubject;

        const ds = config.getDataSourceConfiguration('parent-1');

        // Act - DevExtreme hands back a string value for the number-typed column
        const updatePromise = (ds as any).store().update('element-1', { 'Length,Dimensions_model-1': { value: '42' } });
        await new Promise((resolve) => setTimeout(resolve, 0));
        responseSubject.next({ isSuccess: true });
        await updatePromise;

        // Assert
        const updatedItem = (quantityTakeoffManagerFacadeStub.updateTakeoffEntry as jest.Mock).mock.calls[0][0];
        expect(updatedItem['Length,Dimensions_model-1'].value).toBe(42);
        expect(typeof updatedItem['Length,Dimensions_model-1'].value).toBe('number');
      });
    });
  });

  describe('updateParentPropertiesWithRecomputedValues', () => {
    let config: TakeoffItemDataSourceConfig;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);

      // Setup modelsList for propertyType resolution
      config['modelsList'] = [
        {
          id: 'model-1',
          activeProperties: [
            { propertyName: 'area', pSetName: 'Qto', propertyType: PropertyType.AreaMeasure },
            { propertyName: 'volume', pSetName: 'Qto', propertyType: PropertyType.VolumeMeasure },
          ],
        } as Model3D,
      ];
    });

    it('should update parent properties with recomputed values', () => {
      const parentItem = {
        id: 'parent-1',
        jobModelId: 'model-1', // Add jobModelId for propertyType resolution
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        count: {
          value: 10,
          isManuallyEdited: true,
          originalValue: 5,
        } as PropertyDetail,
        length: {
          value: 20,
          isManuallyEdited: false,
          propertyType: PropertyType.LengthMeasure,
        },
      } as ConnectFileItem;

      const recomputedValues = {
        count: 4,
        length: 15,
        'area_model-1': 20, // Property keys in recomputed values include jobModelId suffix (matches model-1)
        origin: OriginType.varies, // Special case property
        sourceFileId: OriginType.varies, // case 0: mixed sources â†’ varies
      };

      (config as any).updateParentPropertiesWithRecomputedValues(parentItem, recomputedValues);

      // Verify count property - isManuallyEdited true, so only originalValue updates
      expect(parentItem.count.value).toBe(10); // value unchanged due to isManuallyEdited
      expect(parentItem.count.isManuallyEdited).toBe(true);
      expect(parentItem.count.originalValue).toBe(4); // originalValue updated

      // Verify length property - isManuallyEdited false, so value updates
      expect(parentItem.length.value).toBe(15);
      expect(parentItem.length.isManuallyEdited).toBe(false);
      expect(parentItem.length.propertyType).toBe(PropertyType.LengthMeasure);

      // Verify area property - didn't exist before, should be created with propertyType resolved
      expect(parentItem).toHaveProperty('area_model-1');
      expect(parentItem['area_model-1'].value).toBe(20);
      expect(parentItem['area_model-1'].isManuallyEdited).toBe(false);
      expect(parentItem['area_model-1'].propertyType).toBe(PropertyType.AreaMeasure); // Resolved from key suffix

      expect(parentItem.origin).toBe(OriginType.varies); // origin should update directly
      expect(parentItem.sourceFileId).toEqual(OriginType.varies);
    });

    it('should reset properties that exist on parent but not in recomputed values', () => {
      // Arrange - Parent has properties that won't be in recomputed values
      const parentItem = {
        id: 'parent-1',
        jobModelId: 'model-1',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        count: {
          value: 10,
          isManuallyEdited: false,
          originalValue: 5,
        } as PropertyDetail,
        volume: {
          value: 50,
          isManuallyEdited: false,
          originalValue: 40,
        } as PropertyDetail,
        area: {
          value: 100,
          isManuallyEdited: true, // Manually edited - should NOT be reset
          originalValue: 80,
        } as PropertyDetail,
      } as ConnectFileItem;

      // Recomputed values only include count (volume and area are missing)
      const recomputedValues = {
        count: 15,
      };

      // Act
      (config as any).updateParentPropertiesWithRecomputedValues(parentItem, recomputedValues);

      // Assert
      // count should be updated (present in recomputed values)
      expect(parentItem.count.value).toBe(15);

      // volume should be deleted (not in recomputed values, not manually edited)
      expect(parentItem.volume).toBeUndefined();

      // area should remain unchanged (manually edited properties are preserved)
      expect(parentItem.area.value).toBe(100);
      expect(parentItem.area.originalValue).toBe(80);
      expect(parentItem.area.isManuallyEdited).toBe(true);
    });

    it('should handle empty recomputed values (all properties reset)', () => {
      // Arrange - Parent has properties but recomputed values are empty
      const parentItem = {
        id: 'parent-1',
        jobModelId: 'model-1',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        count: {
          value: 10,
          isManuallyEdited: false,
          originalValue: 5,
        } as PropertyDetail,
        volume: {
          value: 50,
          isManuallyEdited: false,
          originalValue: 40,
        } as PropertyDetail,
      } as ConnectFileItem;

      const recomputedValues = {}; // All elements deleted or no child values

      // Act
      (config as any).updateParentPropertiesWithRecomputedValues(parentItem, recomputedValues);

      // Assert - All non-manually-edited properties should be deleted
      expect(parentItem.count).toBeUndefined();
      expect(parentItem.volume).toBeUndefined();
    });
  });
});

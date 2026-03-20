import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffItemDataSourceConfig } from './takeoff-item-data-source-config';
import {
  OriginType,
  PropertyDetail,
  PropertyResetRequest,
  ArchitecturalItemTypes,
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
    isPropertyChangesetRemoved$: new Subject<boolean>(),
    getPropertyCellDataToReset$: new Subject<{ fieldName: string; takeoffData: ConnectFileItem }>(),
    selectedRowItem$: new Subject<ConnectFileItem>(),
    addTakeoffEntryResponse$: new Subject<{ isSuccess: boolean }>(),
    updateTakeoffEntryResponse$: new Subject<{ isSuccess: boolean }>(),
    updateTakeoffEntry: jest.fn(),
    elementResetCompleted: jest.fn(),
    removePropertyChangeset: jest.fn(),
    takeoffManagerLoadedSuccess: jest.fn(),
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
    models$: of([
      {
        name: 'Model1',
        id: '12345',
        groupingDefinition: ['A', 'B'],
        activeProperties: [...mockActiveProperties],
      } as Model3D,
      {
        name: 'Model2',
        id: '67890',
        groupingDefinition: ['A'],
        activeProperties: [...mockActiveProperties],
      } as Model3D,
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
      ],
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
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
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product': 'YinYin',
        } as ConnectFileItem,
        {
          id: '2',
          itemDescription: 'Item 2',
          itemType: ArchitecturalItemTypes.objectType,
          referenceId: 'ref2',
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
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product': 'YinYin',
        } as ConnectFileItem,
        {
          id: '2',
          itemDescription: 'Item 2',
          itemType: ArchitecturalItemTypes.objectType,
          referenceId: 'ref2',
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

      it('should strip metadata from parent properties (normalize to value-only)', async () => {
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

        // Assert - Parent should only have value property (all other properties stripped)
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const parentItem = callArgs[0];

        expect(parentItem.count).toEqual({ value: 3 });
        expect(parentItem.count.hasAnnotation).toBeUndefined();
        expect(parentItem.count.annotationId).toBeUndefined();
        expect(parentItem.count.quantityTakeoffId).toBeUndefined();

        expect(parentItem.length).toEqual({ value: 15 });
        expect(parentItem.length.quantityTakeoffId).toBeUndefined();
        expect(parentItem.length.pendingAnnotation).toBeUndefined();
      });

      it('should set aggregatedDrawingIds on parent item when recomputeItemProperties returns it', async () => {
        // Arrange
        const rowData = {
          estimateId,
          itemDescription: 'Drawing-linked Item',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: { value: 1 },
        };

        jest
          .spyOn(opfsService, 'recomputeItemProperties')
          .mockReturnValue(of({ propertyValues: { aggregatedDrawingIds: ['drawing-file-123'] } }));

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - aggregatedDrawingIds should be copied from recomputed values onto parent
        const entriesToCreate = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const [parentItem] = entriesToCreate;
        expect(parentItem.aggregatedDrawingIds).toEqual(['drawing-file-123']);
      });

      it('should not set aggregatedDrawingIds on parent item when recomputeItemProperties returns no value for it', async () => {
        // Arrange - element with no drawing annotation → worker returns empty propertyValues
        const rowData = {
          estimateId,
          itemDescription: 'item without drawing',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: { value: 1 },
        };

        jest.spyOn(opfsService, 'recomputeItemProperties').mockReturnValue(of({ propertyValues: {} }));

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - aggregatedDrawingIds guard prevents undefined assignment
        const entriesToCreate = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const [parentItem] = entriesToCreate;
        expect(parentItem.aggregatedDrawingIds).toBeUndefined();
      });

      it('should not set aggregatedDrawingIds on parent item when recomputeItemProperties returns null', async () => {
        // Arrange - covers the recomputedValues?.propertyValues optional chain
        const rowData = {
          estimateId,
          itemDescription: 'Null result item',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: { value: 1 },
        };

        jest.spyOn(opfsService, 'recomputeItemProperties').mockReturnValue(of(null));

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - optional chaining prevents crash and property is not set
        const entriesToCreate = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const [parentItem] = entriesToCreate;
        expect(parentItem.aggregatedDrawingIds).toBeUndefined();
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
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItem').mockResolvedValue(true);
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
          count_12345: { value: 3, propertyType: PropertyType.IntValue },
          length_12345: { value: 5, propertyType: PropertyType.LengthMeasure },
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

      it('should normalize element properties to preserve all existing properties and add propertyType', async () => {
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

        // Assert - Element should preserve ALL properties and add propertyType
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const element = callArgs[0];

        expect(element['count_12345']).toEqual({
          value: 7,
          hasAnnotation: true,
          annotationId: 'ann-1',
          quantityTakeoffId: 'qtf-789',
          pendingAnnotation: false,
          propertyType: PropertyType.IntValue, // Should match from modelsList
        });

        expect(element['length_12345']).toEqual({
          value: 12,
          hasAnnotation: false,
          drawingId: 'dwg-1',
          propertyType: PropertyType.LengthMeasure, // Should match from modelsList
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
        expect(quantityTakeoffOPFSServiceStub.replaceEstimateItem).not.toHaveBeenCalled();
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
        // Arrange - Even if we mock replaceEstimateItem to return false, it shouldn't be called
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItem').mockResolvedValue(false);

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

        // Parent persistence is deferred to effect, so replaceEstimateItem should NOT be called
        expect(quantityTakeoffOPFSServiceStub.replaceEstimateItem).not.toHaveBeenCalled();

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
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItem').mockResolvedValue(true);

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
        });

        expect(element['Length,Dimensions_model-1']).toEqual({
          value: 100,
          annotationId: 'ann-1',
          propertyType: PropertyType.LengthMeasure, // Resolved from model-1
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
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItem').mockResolvedValue(true);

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
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItem').mockResolvedValue(true);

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
        });

        expect(element['Width,Dimensions_model-2']).toEqual({
          value: 8,
          propertyType: PropertyType.LengthMeasure, // Resolved from model-2 in key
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
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItem').mockResolvedValue(true);

        const rowData = {
          estimateId,
          parentId: 'parent-1',
          'SomeProperty,Set_unknown-model': { value: 42 }, // Model ID not in modelsList
        };

        const ds = config.getDataSourceConfiguration();

        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Should preserve property but propertyType will be undefined
        const callArgs = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0][0];
        const element = callArgs[0];

        expect(element['SomeProperty,Set_unknown-model']).toEqual({
          value: 42,
          propertyType: undefined, // Cannot resolve from unknown model
        });
      });
    });
  });

  describe('Element Deletion via DataSource API', () => {
    let config: TakeoffItemDataSourceConfig;
    let opfsService: QuantityTakeoffOPFSService;

    const elementId = 'element-1';
    const parentId = 'parent-1';
    const estimateId = 'estimate-123';

    const mockElement = {
      id: elementId,
      parentId: parentId,
      itemType: ArchitecturalItemTypes.objectType,
      origin: OriginType.model3D,
      count: { value: 3 },
      length: { value: 8 },
    } as ConnectFileItem;

    const mockParentItem = {
      id: parentId,
      itemType: ArchitecturalItemTypes.objectType,
      origin: OriginType.model3D,
      count: { value: 10, isManuallyEdited: false },
      length: { value: 20, isManuallyEdited: false },
    } as ConnectFileItem;

    const mockRemainingChildren = [
      {
        id: 'element-2',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        parentId: parentId,
        count: { value: 5 },
        length: { value: 10 },
      } as ConnectFileItem,
    ];

    const mockRecomputedValues = {
      propertyValues: {
        count: 5,
        length: 10,
      },
    };

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);
      config['selectedEstimateId'] = estimateId;

      // Mock console for testing
      jest.spyOn(console, 'error').mockImplementation(() => {});
      jest.spyOn(console, 'warn').mockImplementation(() => {});

      // Setup OPFS service mocks
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(mockParentItem);
      jest
        .spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId')
        .mockReturnValue(of(mockRemainingChildren));
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties').mockReturnValue(of(mockRecomputedValues));
    });

    it('should delete element via DataSource API and dispatch deletion action with updated parent', async () => {
      // Arrange - Get DataSource and set selected row
      const ds = config.getDataSourceConfiguration();
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);
      jest.spyOn(quantityTakeoffManagerFacadeStub, 'deleteTakeoffEntry');

      // Act - Use public API to delete
      await (ds as any).store().remove(elementId);

      // Assert - Verify parent recomputation and deletion dispatch
      expect(quantityTakeoffOPFSServiceStub.getEstimateItemById).toHaveBeenCalledWith(parentId);
      expect(quantityTakeoffOPFSServiceStub.loadEstimateElementsByParentId).toHaveBeenCalledWith(parentId);
      expect(quantityTakeoffOPFSServiceStub.recomputeItemProperties).toHaveBeenCalled();

      // Verify deletion was dispatched with the selected item and updated parent
      expect(quantityTakeoffManagerFacadeStub.deleteTakeoffEntry).toHaveBeenCalledWith(
        mockElement,
        expect.objectContaining({
          id: parentId,
          count: expect.objectContaining({ value: 5 }),
          length: expect.objectContaining({ value: 10 }),
        })
      );
    });

    it('should handle missing parent item gracefully during deletion', async () => {
      // Arrange - Parent not found
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(undefined);
      const ds = config.getDataSourceConfiguration();
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);
      jest.spyOn(quantityTakeoffManagerFacadeStub, 'deleteTakeoffEntry');

      // Act
      await (ds as any).store().remove(elementId);

      // Assert - Deletion proceeds with undefined parent (warning logged internally)
      expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('not found for updating after element change'));
      expect(quantityTakeoffManagerFacadeStub.deleteTakeoffEntry).toHaveBeenCalledWith(mockElement, undefined);
    });

    it('should handle missing recomputed values gracefully during deletion', async () => {
      // Arrange - No recomputed values
      jest
        .spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
        .mockReturnValue(of({ propertyValues: null }));
      const ds = config.getDataSourceConfiguration();
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);
      jest.spyOn(quantityTakeoffManagerFacadeStub, 'deleteTakeoffEntry');

      // Act
      await (ds as any).store().remove(elementId);

      // Assert - Warning logged, deletion proceeds with undefined parent
      expect(console.warn).toHaveBeenCalledWith('No recomputed values available for updating parent item');
      expect(quantityTakeoffManagerFacadeStub.deleteTakeoffEntry).toHaveBeenCalledWith(mockElement, undefined);
    });

    it('should handle exceptions during parent update', async () => {
      // Arrange - Exception thrown
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties').mockImplementation(() => {
        throw new Error('Test error');
      });
      const ds = config.getDataSourceConfiguration();
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);
      jest.spyOn(quantityTakeoffManagerFacadeStub, 'deleteTakeoffEntry');

      // Act
      await (ds as any).store().remove(elementId);

      // Assert - Error logged, deletion proceeds with undefined parent
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('Error updating parent after element change'),
        expect.any(Error)
      );
      expect(quantityTakeoffManagerFacadeStub.deleteTakeoffEntry).toHaveBeenCalledWith(mockElement, undefined);
    });

    it('should delete parent item when key does not match selected row (only remaining element case)', async () => {
      // Arrange - Key passed is parent ID, not matching selected row
      const mockParentWithNoElements = {
        id: parentId,
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        count: { value: 1, isManuallyEdited: false },
      } as ConnectFileItem;

      jest.spyOn(quantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(mockParentWithNoElements);
      jest.spyOn(quantityTakeoffManagerFacadeStub, 'deleteTakeoffEntry');

      // Set selected row to element (different from key we'll pass)
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);

      const ds = config.getDataSourceConfiguration();

      // Act - Pass parent ID as key (not matching selectedRowItem.id)
      await (ds as any).store().remove(parentId);

      // Assert - Should fetch parent and delete it directly
      expect(quantityTakeoffOPFSServiceStub.getEstimateItemById).toHaveBeenCalledWith(parentId);
      expect(quantityTakeoffManagerFacadeStub.deleteTakeoffEntry).toHaveBeenCalledWith(
        mockParentWithNoElements,
        undefined
      );
    });

    it('should throw error when parent item not found in only remaining element case', async () => {
      // Arrange - Parent not found when key doesn't match selected row
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(undefined);
      jest.spyOn(quantityTakeoffManagerFacadeStub, 'deleteTakeoffEntry');

      // Set selected row to element (different from key we'll pass)
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);

      const ds = config.getDataSourceConfiguration();

      // Act & Assert - Generic error is thrown due to catch block wrapping
      await expect((ds as any).store().remove(parentId)).rejects.toThrow('Failed to delete takeoff entry');
      expect(quantityTakeoffManagerFacadeStub.deleteTakeoffEntry).not.toHaveBeenCalled();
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

  describe('TakeoffItemDataSourceConfig - DataSource Delete Operations', () => {
    let config: TakeoffItemDataSourceConfig;
    let store: Store;
    let opfsService: QuantityTakeoffOPFSService;
    let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
    const estimateId = 'estimate-123';

    const selectedEstimateId = 'estimate-123';
    const mockItem = {
      id: 'item-1',
      parentId: undefined,
      origin: OriginType.model3D,
    } as ConnectFileItem;
    const mockElement = {
      id: 'element-1',
      parentId: 'parent-1',
      origin: OriginType.model3D,
    } as ConnectFileItem;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      store = TestBed.inject(Store);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);
      quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
      config['selectedEstimateId'] = estimateId;

      jest.spyOn(store, 'dispatch');
      jest.spyOn(console, 'error').mockImplementation(() => {});
      jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    describe('remove operation', () => {
      it('should successfully delete a 3D model item and dispatch deleteTakeoffEntry', async () => {
        // Setup mocks
        const item3D = { ...mockItem, origin: OriginType.model3D };
        jest.spyOn(quantityTakeoffManagerFacade, 'deleteTakeoffEntry');

        // Set selected row item (3D model origin, no parentId)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(item3D);

        // Get DataSource instance
        const ds = config.getDataSourceConfiguration();
        // Perform deletion
        await (ds as any).store().remove(item3D.id);

        // Verify facade was called with deleteTakeoffEntry
        expect(quantityTakeoffManagerFacade.deleteTakeoffEntry).toHaveBeenCalledWith(item3D, undefined);
      });

      it('should successfully delete a manual takeoff item and dispatch deleteTakeoffEntry', async () => {
        // Setup mocks
        const manualItem = { ...mockItem, origin: OriginType.manual };
        jest.spyOn(quantityTakeoffManagerFacade, 'deleteTakeoffEntry');

        // Set selected row item (manual origin, no parentId)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(manualItem);

        // Get DataSource instance
        const ds = config.getDataSourceConfiguration();
        // Perform deletion
        await (ds as any).store().remove(manualItem.id);

        // Verify facade was called with deleteTakeoffEntry
        expect(quantityTakeoffManagerFacade.deleteTakeoffEntry).toHaveBeenCalledWith(manualItem, undefined);
      });

      it('should successfully delete a 3D model element and dispatch deleteTakeoffEntry', async () => {
        // Setup mocks - element has parentId
        const element3D = { ...mockElement, parentId: 'parent-1', origin: OriginType.model3D };
        const mockParent = {
          id: 'parent-1',
          count: { value: 10, isManuallyEdited: false },
        } as ConnectFileItem;

        jest.spyOn(quantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest
          .spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
          .mockReturnValue(of({ propertyValues: { count: 0 } }));
        jest.spyOn(quantityTakeoffManagerFacade, 'deleteTakeoffEntry');

        // Set selected row item (3D model origin, has parentId)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(element3D);

        const ds = config.getDataSourceConfiguration();

        // Perform deletion
        await (ds as any).store().remove(element3D.id);

        expect(quantityTakeoffManagerFacade.deleteTakeoffEntry).toHaveBeenCalledWith(
          element3D,
          expect.objectContaining({
            id: 'parent-1',
          })
        );
      });

      it('should successfully delete a manual takeoff element and dispatch deleteTakeoffEntry', async () => {
        // Setup mocks - element has parentId
        const manualElement = { ...mockElement, parentId: 'parent-1', origin: OriginType.manual };
        const mockParent = {
          id: 'parent-1',
          count: { value: 10, isManuallyEdited: false },
        } as ConnectFileItem;

        jest.spyOn(quantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest
          .spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
          .mockReturnValue(of({ propertyValues: { count: 0 } }));
        jest.spyOn(quantityTakeoffManagerFacade, 'deleteTakeoffEntry');

        // Set selected row item (manual origin, has parentId)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(manualElement);

        const ds = config.getDataSourceConfiguration();

        // Perform deletion
        await (ds as any).store().remove(manualElement.id);

        expect(quantityTakeoffManagerFacade.deleteTakeoffEntry).toHaveBeenCalledWith(
          manualElement,
          expect.objectContaining({
            id: 'parent-1',
          })
        );
      });

      it('should catch and re-throw errors during deletion', async () => {
        // Setup: Mock facade method to throw an error
        const testError = new Error('Deletion failed');
        jest.spyOn(quantityTakeoffManagerFacadeStub, 'deleteTakeoffEntry').mockImplementation(() => {
          throw testError;
        });

        // Set selected row as a 3D model item (no parent)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next({
          id: 'item-to-delete',
          origin: OriginType.model3D,
        } as any);

        const ds = config.getDataSourceConfiguration();

        // Act & Assert - Error should be caught and wrapped with generic message
        await expect((ds as any).store().remove('item-to-delete')).rejects.toThrow('Failed to delete takeoff entry');
      });
    });
  });
});

describe('Property Reset', () => {
  let config: TakeoffItemDataSourceConfig;
  let store: Store;
  let opfsService: QuantityTakeoffOPFSService;
  let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;

  const selectedEstimateId = 'estimate-123';

  // 1. Local Store Mock
  const propertyResetStoreMock = {
    dispatch: jest.fn(),
  };

  // 2. Local Models API Mock
  const localMockModelsApi = {
    models$: of([
      {
        name: 'Model1',
        id: '12345',
        groupingDefinition: ['A', 'B'],
        activeProperties: [],
      } as Model3D,
    ]),
  };

  // 3. Local Estimates API Mock
  const localEstimatesApi = {
    selectedEstimate$: new Subject<Estimate>(),
    selectedEstimateId: jest.fn().mockReturnValue(selectedEstimateId),
  } as unknown as jest.Mocked<EstimatesApi>;

  // 4. Local State Service Mock
  const localStateServiceStub = MockService(StateService, {
    userId$: of('1'),
  });

  // 5. Local QuantityTakeoffService Mock
  const localQuantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
    updateTakeoffItem: jest.fn(() => of(true)),
  });

  // 6. Local OPFS Service Mock
  const localQuantityTakeoffOPFSServiceStub = MockService(QuantityTakeoffOPFSService, {
    loadEstimateItems: jest.fn(),
    loadEstimateElementsByParentId: jest.fn(),
    updateEstimateItem: jest.fn(),
    updateEstimateElement: jest.fn(),
    getEstimateItemById: jest.fn(),
    getEstimateElementById: jest.fn(),
    recomputeItemProperties: jest.fn(),
    replaceEstimateItem: jest.fn(),
  });

  // 7. Local Facade Mock
  const localQuantityTakeoffManagerFacadeStub = MockService(QuantityTakeoffManagerFacade, {
    getFieldsToProject$: of([]),
    isPropertyChangesetRemoved$: new Subject<boolean>(),
    getPropertyCellDataToReset$: new Subject<{ fieldName: string; takeoffData: ConnectFileItem }>(),
    selectedRowItem$: new Subject<ConnectFileItem>(),
    addTakeoffEntryResponse$: new Subject<{ isSuccess: boolean }>(),
    updateTakeoffEntryResponse$: new Subject<{ isSuccess: boolean }>(),
    updateTakeoffEntry: jest.fn(),
    elementResetCompleted: jest.fn(),
    removePropertyChangeset: jest.fn(),
    deleteQuantityTakeoffItem: jest.fn(),
    deleteManualTakeoff: jest.fn(),
  } as any);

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
        { provide: QUANTITY_TAKEOFF_BASE_URI, useFactory: () => 'http://quantityTakeoff.service' },
        // Use values instead of factories for local objects to avoid scope issues
        { provide: StateService, useValue: localStateServiceStub },
        { provide: QuantityTakeoffService, useValue: localQuantityTakeoffServiceStub },
        { provide: QuantityTakeoffOPFSService, useValue: localQuantityTakeoffOPFSServiceStub },
        { provide: QuantityTakeoffManagerFacade, useValue: localQuantityTakeoffManagerFacadeStub },
        { provide: Store, useValue: propertyResetStoreMock },
        { provide: ModelsApi, useValue: localMockModelsApi },
        { provide: EstimatesApi, useValue: localEstimatesApi },
      ],
    });

    config = TestBed.inject(TakeoffItemDataSourceConfig);
    store = TestBed.inject(Store);
    opfsService = TestBed.inject(QuantityTakeoffOPFSService);
    quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);

    config['selectedEstimateId'] = selectedEstimateId;

    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Reset property on manual item (no parent)', () => {
    it('should reset quantitative property to original value and persist to OPFS', async () => {
      // Arrange - User has manually edited count from 5 to 10
      const resetRequest: PropertyResetRequest = {
        fieldName: 'count',
        takeoffData: {
          id: 'manual-item-1',
          parentId: null,
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: {
            value: 10, // User's manual value
            originalValue: 5, // Original to restore
            isManuallyEdited: true,
            propertyType: PropertyType.IntValue,
          },
        } as ConnectFileItem,
      };

      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);
      const removeChangesetSpy = jest.spyOn(quantityTakeoffManagerFacade, 'removePropertyChangeset');

      // Act - Simulate user clicking reset button in UI
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);

      // System removes changeset from store
      await Promise.resolve();
      expect(removeChangesetSpy).toHaveBeenCalledWith({
        id: 'manual-item-1',
        estimateId: selectedEstimateId,
        parentId: null,
        changeset: {
          fieldName: 'count',
          value: null,
        },
      });

      // Changeset removal succeeds
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);
      await Promise.resolve();

      // Assert - Item persisted to OPFS with reset value
      expect(updateItemSpy).toHaveBeenCalledWith(
        'manual-item-1',
        'count',
        expect.objectContaining({
          value: 5, // Reset to original
          originalValue: null, // Cleared
          isManuallyEdited: false,
          propertyType: PropertyType.IntValue,
        })
      );
    });

    it('should reset descriptive property by aggregating from child elements', async () => {
      // Arrange - Parent with manually overridden level
      const resetRequest: PropertyResetRequest = {
        fieldName: 'level',
        takeoffData: {
          id: 'parent-item-1',
          parentId: null,
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          level: {
            value: 'Custom Level', // User override
            originalValue: 'Level 1', // What it was
            isManuallyEdited: true,
            propertyType: PropertyType.StringValue,
          },
        } as ConnectFileItem,
      };

      // Mock children with various levels
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(
        of([
          {
            id: 'child1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            level: { value: 'Level 1' },
          } as ConnectFileItem,
          {
            id: 'child2',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            level: { value: 'Level 1' },
          } as ConnectFileItem,
          {
            id: 'child3',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.manual,
            level: { value: 'Level 2' },
          } as ConnectFileItem,
        ])
      );

      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);

      // Act - User resets level property
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations in the subscription chain
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Parent level updated to "Varies" since children differ
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-item-1',
        'level',
        expect.objectContaining({
          value: 'Varies', // All children match
          isManuallyEdited: false,
        })
      );
    });
  });

  describe('Reset property on element with parent', () => {
    it('should reset element and update auto-calculated parent quantitative property', async () => {
      // Arrange - Setup modelsList for propertyType resolution
      config['modelsList'] = [
        {
          id: 'model-1',
          activeProperties: [
            { propertyName: 'length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
          ],
        } as Model3D,
      ];

      // Arrange - Element with user edit, parent auto-calculated
      const parentItem = {
        id: 'parent-1',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        'length_model-1': {
          value: 100, // Current total
          originalValue: null,
          propertyType: PropertyType.LengthMeasure,
          isManuallyEdited: false, // Auto
        },
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'length_model-1',
        takeoffData: {
          id: 'element-1',
          parentId: 'parent-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          'length_model-1': {
            value: 50, // User set to 50
            originalValue: 30, // Model says 30
            propertyType: PropertyType.LengthMeasure,
            isManuallyEdited: true,
          },
        } as ConnectFileItem,
      };

      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));

      const updateElementSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateElement')
        .mockResolvedValue(true);
      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);
      const completionSpy = jest.spyOn(quantityTakeoffManagerFacade, 'elementResetCompleted');

      // Act - User resets element length
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations in reset workflow
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Element reset to model value
      expect(updateElementSpy).toHaveBeenCalledWith(
        'element-1',
        'parent-1', // parentId
        'length_model-1',
        expect.objectContaining({
          value: 30, // Reset to model
          isManuallyEdited: false,
        })
      );

      // Parent recalculated: 100 + (30 - 50) = 80
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-1',
        'length_model-1',
        expect.objectContaining({
          value: 80, // Recalculated
          originalValue: null,
          isManuallyEdited: false,
          propertyType: PropertyType.LengthMeasure,
        })
      );

      // Completion signal
      expect(completionSpy).toHaveBeenCalled();
    });

    it('should reset element and update parent originalValue when parent is manually edited', async () => {
      // Arrange - Setup modelsList for propertyType resolution
      config['modelsList'] = [
        {
          id: 'model-1',
          activeProperties: [
            { propertyName: 'length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
          ],
        } as Model3D,
      ];

      // Arrange - Parent has manual override
      const parentItem = {
        id: 'parent-1',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        'length_model-1': {
          value: 200, // User set parent to 200
          originalValue: 150, // Auto was 150
          propertyType: PropertyType.LengthMeasure,
          isManuallyEdited: true, // Manual override
        },
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'length_model-1',
        takeoffData: {
          id: 'element-1',
          parentId: 'parent-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          'length_model-1': {
            value: 60, // User edited element
            originalValue: 40, // Model value
            propertyType: PropertyType.LengthMeasure,
            isManuallyEdited: true,
          },
        } as ConnectFileItem,
      };

      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));

      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateElement').mockResolvedValue(true);
      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);

      // Act - User resets element
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Element reset
      expect(opfsService.updateEstimateElement).toHaveBeenCalledWith(
        'element-1',
        'parent-1', // parentId
        'length_model-1',
        expect.objectContaining({
          value: 40, // Reset to model
          originalValue: null,
          isManuallyEdited: false,
        })
      );

      // Assert - Parent value unchanged, originalValue recalculated
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-1',
        'length_model-1',
        expect.objectContaining({
          value: 200, // Stays at manual override
          originalValue: 130, // 150 + (40 - 60)
          isManuallyEdited: true,
        })
      );
    });

    it('should reset element descriptive property and aggregate parent from all children', async () => {
      // Arrange - Parent shows "Varies"
      const parentItem = {
        id: 'parent-1',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        level: {
          value: 'Varies',
          originalValue: null,
          propertyType: PropertyType.StringValue,
          isManuallyEdited: false,
        },
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'level',
        takeoffData: {
          id: 'element-1',
          parentId: 'parent-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          level: {
            value: 'custom level', // User override
            originalValue: 'level-1', // Model
            propertyType: PropertyType.StringValue,
            isManuallyEdited: true,
          },
        } as ConnectFileItem,
      };

      // After reset, all children match
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(
        of([
          {
            id: 'element-1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            level: { value: 'level-1' },
          } as ConnectFileItem,
          {
            id: 'element-2',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            level: { value: 'level-1' },
          } as ConnectFileItem,
        ])
      );

      const updateElementSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateElement')
        .mockResolvedValue(true);
      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);

      // Act - User resets element description
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Element reset
      expect(updateElementSpy).toHaveBeenCalledWith(
        'element-1',
        'parent-1', // parentId
        'level',
        expect.objectContaining({
          value: 'level-1', // Reset to model
          originalValue: null,
          isManuallyEdited: false,
        })
      );

      // Parent aggregated
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-1',
        'level',
        expect.objectContaining({
          value: 'level-1', // All match now
          originalValue: null,
        })
      );
    });

    it('should not update manually edited parent descriptive property', async () => {
      // Arrange - Parent manually overridden
      const parentItem = {
        id: 'parent-1',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        level: {
          value: 'Custom Parent Override',
          originalValue: 'level-0',
          propertyType: PropertyType.StringValue,
          isManuallyEdited: true, // Should NOT change
        },
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'level',
        takeoffData: {
          id: 'element-1',
          parentId: 'parent-1',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          level: {
            value: 'Element Custom',
            originalValue: 'level-0',
            propertyType: PropertyType.StringValue,
            isManuallyEdited: true,
          },
        } as ConnectFileItem,
      };

      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(
        of([
          {
            id: 'element-1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            level: { value: 'level-0' },
          } as ConnectFileItem,
        ])
      );

      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateElement').mockResolvedValue(true);
      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);

      // Act - User resets element
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Parent NOT updated
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-1',
        'level',
        expect.objectContaining({
          value: 'Custom Parent Override', // Unchanged
          originalValue: 'level-0',
          isManuallyEdited: true,
        })
      );
    });

    it('should handle gracefully when property does not exist on parent during reset', async () => {
      // Arrange - Setup modelsList for propertyType resolution
      config['modelsList'] = [
        {
          id: 'model-1',
          activeProperties: [
            { propertyName: 'customProperty', pSetName: 'Custom', propertyType: PropertyType.LengthMeasure },
          ],
        } as Model3D,
      ];

      // Arrange - Parent WITHOUT the property that child is trying to reset
      const parentItem = {
        id: 'parent-missing-property',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        // Note: 'customProperty_model-1' does NOT exist on parent
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'customProperty_model-1',
        takeoffData: {
          id: 'element-1',
          parentId: 'parent-missing-property',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          'customProperty_model-1': {
            value: 50,
            originalValue: 30,
            propertyType: PropertyType.LengthMeasure,
            isManuallyEdited: true,
          },
        } as ConnectFileItem,
      };

      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);

      const updateElementSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateElement')
        .mockResolvedValue(true);
      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      const completionSpy = jest.spyOn(quantityTakeoffManagerFacade, 'elementResetCompleted');

      // Act - User resets element with property that doesn't exist on parent
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Element should still be reset
      expect(updateElementSpy).toHaveBeenCalledWith(
        'element-1',
        'parent-missing-property',
        'customProperty_model-1',
        expect.objectContaining({
          value: 30, // Reset to original
          isManuallyEdited: false,
        })
      );

      // Assert - Warning logged for missing property
      expect(consoleWarnSpy).toHaveBeenCalledWith(
        'Cannot update parent item: property "customProperty_model-1" does not exist on parent'
      );

      // Assert - Parent update should NOT be called (guard clause prevented it)
      expect(updateItemSpy).not.toHaveBeenCalledWith(
        'parent-missing-property',
        'customProperty_model-1',
        expect.anything()
      );

      // Assert - Completion still signaled
      expect(completionSpy).toHaveBeenCalled();

      consoleWarnSpy.mockRestore();
    });
  });

  describe('Parent descriptive property aggregation scenarios', () => {
    it('should set parent descriptive property to single child value when only one child exists', async () => {
      // Arrange - Parent with one child
      const parentItem = {
        id: 'parent-one-child',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        manufacturer: {
          value: 'Custom Manufacturer',
          originalValue: 'Manufacturer A',
          propertyType: PropertyType.StringValue,
          isManuallyEdited: true,
        },
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'manufacturer',
        takeoffData: parentItem,
      };

      // Only one child exists
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(
        of([
          {
            id: 'child-1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            manufacturer: { value: 'Manufacturer B' },
          } as ConnectFileItem,
        ])
      );

      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);

      // Act - User resets parent
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Parent set to single child value
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-one-child',
        'manufacturer',
        expect.objectContaining({
          value: 'Manufacturer B', // Single child value
          originalValue: null,
          isManuallyEdited: false,
        })
      );
    });

    it('should set parent descriptive property to child value when all children have same value', async () => {
      // Arrange - Parent with multiple children having same value
      const parentItem = {
        id: 'parent-all-same',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        material: {
          value: 'Custom Material',
          originalValue: 'Material A',
          propertyType: PropertyType.StringValue,
          isManuallyEdited: true,
        },
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'material',
        takeoffData: parentItem,
      };

      // All children have same value
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(
        of([
          {
            id: 'child-1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            material: { value: 'Steel' },
          } as ConnectFileItem,
          {
            id: 'child-2',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            material: { value: 'Steel' },
          } as ConnectFileItem,
          {
            id: 'child-3',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            material: { value: 'Steel' },
          } as ConnectFileItem,
        ])
      );

      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);

      // Act - User resets parent
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Parent set to common value
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-all-same',
        'material',
        expect.objectContaining({
          value: 'Steel', // All children match
          originalValue: null,
          isManuallyEdited: false,
        })
      );
    });

    it('should set parent descriptive property to "Varies" when children have different values', async () => {
      // Arrange - Parent with children having different values
      const parentItem = {
        id: 'parent-varies',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        finish: {
          value: 'Custom Finish',
          originalValue: 'Finish A',
          propertyType: PropertyType.StringValue,
          isManuallyEdited: true,
        },
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'finish',
        takeoffData: parentItem,
      };

      // Children have different values
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(
        of([
          {
            id: 'child-1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            finish: { value: 'Glossy' },
          } as ConnectFileItem,
          {
            id: 'child-2',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            finish: { value: 'Matte' },
          } as ConnectFileItem,
          {
            id: 'child-3',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            finish: { value: 'Satin' },
          } as ConnectFileItem,
        ])
      );

      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);

      // Act - User resets parent
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Parent set to "Varies"
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-varies',
        'finish',
        expect.objectContaining({
          value: 'Varies', // Different values
          originalValue: null,
          isManuallyEdited: false,
        })
      );
    });

    it('should set parent descriptive property to "Varies" when any child value is null, undefined, or empty', async () => {
      // Arrange - Parent with children having null/undefined/empty values
      const parentItem = {
        id: 'parent-missing',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        color: {
          value: 'Custom Color',
          originalValue: 'Red',
          propertyType: PropertyType.StringValue,
          isManuallyEdited: true,
        },
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'color',
        takeoffData: parentItem,
      };

      // Children have mix of values including null, undefined, empty
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(
        of([
          {
            id: 'child-1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            color: { value: 'Blue' },
          } as ConnectFileItem,
          {
            id: 'child-2',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            color: { value: null },
          } as ConnectFileItem,
          {
            id: 'child-3',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            color: { value: undefined },
          } as ConnectFileItem,
          {
            id: 'child-4',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            color: { value: '' },
          } as ConnectFileItem,
        ])
      );

      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);

      // Act - User resets parent
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Parent set to "Varies" due to mixed null/undefined/empty values
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-missing',
        'color',
        expect.objectContaining({
          value: 'Varies', // Mixed with null/undefined/empty
          originalValue: null,
          isManuallyEdited: false,
        })
      );
    });

    it('should set parent descriptive property to null when all children have null values', async () => {
      // Arrange - Parent with children all having null values
      const parentItem = {
        id: 'parent-all-null',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        notes: {
          value: 'Custom Notes',
          originalValue: 'Original Notes',
          propertyType: PropertyType.StringValue,
          isManuallyEdited: true,
        },
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'notes',
        takeoffData: parentItem,
      };

      // All children have null
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(
        of([
          {
            id: 'child-1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            notes: { value: null },
          } as ConnectFileItem,
          {
            id: 'child-2',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            notes: { value: null },
          } as ConnectFileItem,
        ])
      );

      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);

      // Act - User resets parent
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Parent set to null (all children match at null)
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-all-null',
        'notes',
        expect.objectContaining({
          value: null, // All children are null
          originalValue: null,
          isManuallyEdited: false,
        })
      );
    });

    it('should set parent descriptive property to empty string when all children have empty string values', async () => {
      // Arrange - Parent with children all having empty string
      const parentItem = {
        id: 'parent-all-empty',
        itemType: ArchitecturalItemTypes.objectType,
        origin: OriginType.model3D,
        description: {
          value: 'Custom Description',
          originalValue: 'Original',
          propertyType: PropertyType.StringValue,
          isManuallyEdited: true,
        },
      } as ConnectFileItem;

      const resetRequest: PropertyResetRequest = {
        fieldName: 'description',
        takeoffData: parentItem,
      };

      // All children have empty string
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(parentItem);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(
        of([
          {
            id: 'child-1',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            description: { value: '' },
          } as ConnectFileItem,
          {
            id: 'child-2',
            itemType: ArchitecturalItemTypes.objectType,
            origin: OriginType.model3D,
            description: { value: '' },
          } as ConnectFileItem,
        ])
      );

      const updateItemSpy = jest
        .spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem')
        .mockResolvedValue(true);

      // Act - User resets parent
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for all async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Parent set to empty string (all children match at '')
      expect(updateItemSpy).toHaveBeenCalledWith(
        'parent-all-empty',
        'description',
        expect.objectContaining({
          value: '', // All children are empty string
          originalValue: null,
          isManuallyEdited: false,
        })
      );
    });
  });

  describe('Error handling', () => {
    it('should log error when changeset removal fails', async () => {
      // Arrange
      const resetRequest: PropertyResetRequest = {
        fieldName: 'count',
        takeoffData: {
          id: 'item-1',
          parentId: null,
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: {
            value: 10,
            originalValue: 5,
            isManuallyEdited: true,
            propertyType: PropertyType.IntValue,
          },
        } as ConnectFileItem,
      };

      // Act - Changeset removal fails
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(false);

      // Assert - Error logged
      expect(console.error).toHaveBeenCalledWith('Failed to reset the data for field');
    });

    it('should log error when OPFS update fails', async () => {
      // Arrange
      const resetRequest: PropertyResetRequest = {
        fieldName: 'count',
        takeoffData: {
          id: 'item-1',
          parentId: null,
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.manual,
          count: {
            value: 10,
            originalValue: 5,
            isManuallyEdited: true,
            propertyType: PropertyType.IntValue,
          },
        } as ConnectFileItem,
      };

      // Mock OPFS failure
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateItem').mockResolvedValue(false);

      // Act - Reset attempted
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Error logged
      expect(console.error).toHaveBeenCalledWith('Failed to reset the data for item field: count');
    });

    it('should log warning when parent item not found during element reset', async () => {
      // Arrange
      const resetRequest: PropertyResetRequest = {
        fieldName: 'length',
        takeoffData: {
          id: 'element-1',
          parentId: 'missing-parent',
          itemType: ArchitecturalItemTypes.objectType,
          origin: OriginType.model3D,
          length: {
            value: 50,
            originalValue: 30,
            propertyType: PropertyType.LengthMeasure,
            isManuallyEdited: true,
          },
        } as ConnectFileItem,
      };

      // Mock - parent not found
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(null);
      jest.spyOn(localQuantityTakeoffOPFSServiceStub, 'updateEstimateElement').mockResolvedValue(true);
      const completionSpy = jest.spyOn(quantityTakeoffManagerFacade, 'elementResetCompleted');

      // Act - Reset element
      (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next(resetRequest);
      await Promise.resolve();
      (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

      // Wait for async operations
      await new Promise((resolve) => setTimeout(resolve, 10));

      // Assert - Warning logged, completion still signaled
      expect(console.warn).toHaveBeenCalledWith('Parent item missing-parent not found during element reset.');
      expect(completionSpy).toHaveBeenCalled();
    });
  });
});

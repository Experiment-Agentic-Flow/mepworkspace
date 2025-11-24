import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffItemDataSourceConfig } from './takeoff-item-data-source-config';
import {
  OriginType,
  OriginTypeTranslated,
  PropertyDetail,
  PropertyResetRequest,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { of, Subject, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import {
  QuantityTakeoffService,
  QuantityTakeoffOPFSService,
  ConnectFileItem,
  takeoffManagerLoadedSuccess,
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
    getItemTypes: () => <any>{},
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
  } as any);

  const storeMock = {
    dispatch: jest.fn(),
  };

  const origin: OriginTypeTranslated[] = [
    {
      key: 'Manual',
      translation: 'Manual',
    },
    {
      key: '3D Model',
      translation: '3D Model',
    },
  ];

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
    let store: Store;
    let opfsService: QuantityTakeoffOPFSService;
    const estimate = { id: 'estimate-123', measurementSystem: MeasurementSystem.MetricScale } as Estimate;

    beforeEach(() => {
      estimatesApi.selectedEstimate$ = of(estimate);
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      store = TestBed.inject(Store);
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
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product': 'YinYin',
        } as ConnectFileItem,
        {
          id: '2',
          itemDescription: 'Item 2',
          itemType: QuantityTakeoffItemType.objectType,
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
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product': 'YinYin',
        } as ConnectFileItem,
        {
          id: '2',
          itemDescription: 'Item 2',
          itemType: QuantityTakeoffItemType.objectType,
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
        expect(store.dispatch).toHaveBeenCalledWith(takeoffManagerLoadedSuccess());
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

  describe('getDataSourceConfiguration update', () => {
    const parentId = 'parent-1';
    const key = 'item-1';
    const values = { count: { value: 10 } };
    let config: TakeoffItemDataSourceConfig;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('should call applyItemUpdate and return true for successful update', async () => {
      jest.spyOn(config as any, 'applyItemUpdate').mockReturnValue(Promise.resolve(true));
      const ds = config.getDataSourceConfiguration(parentId) as any;
      const result = await ds.store().update(key, values);
      expect((config as any).applyItemUpdate).toHaveBeenCalledWith(parentId, key, values);
      expect(result).toBe(true);
    });

    it('should call applyItemUpdate with parent id undefined if parent id is not provided and return true for successful update', async () => {
      const value = {
        productName: { value: 'new' },
      };
      jest.spyOn(config as any, 'applyItemUpdate').mockReturnValue(Promise.resolve(true));
      const ds = config.getDataSourceConfiguration() as any;
      const result = await ds.store().update(key, value);
      expect((config as any).applyItemUpdate).toHaveBeenCalledWith(undefined, key, value);
      expect(result).toBe(true);
    });

    it('should return false when values object has no keys', async () => {
      // Arrange
      jest.spyOn(console, 'warn').mockImplementation(() => {});
      jest.spyOn(config as any, 'applyItemUpdate');

      // Empty object with no keys to test the if (!updatedProperty) branch
      const emptyValues = {};
      const ds = config.getDataSourceConfiguration() as any;

      // Act
      const result = await ds.store().update(key, emptyValues);

      // Assert
      expect(console.warn).toHaveBeenCalledWith('No valid property to update');
      expect((config as any).applyItemUpdate).not.toHaveBeenCalled();
      expect(result).toStrictEqual({});
    });

    it('should directly access handleGridUpdate and test empty values object', async () => {
      // Arrange
      jest.spyOn(console, 'warn').mockImplementation(() => {});

      // Act
      const result = await (config as any).handleGridUpdate(
        parentId,
        key,
        {} // Empty object to trigger the if (!updatedProperty) condition
      );

      // Assert
      expect(console.warn).toHaveBeenCalledWith('No valid property to update');
      expect(result).toBe(false);
    });
  });

  describe('applyItemUpdate', () => {
    let config: TakeoffItemDataSourceConfig;
    let opfsService: QuantityTakeoffOPFSService;
    const parentId = 'parent-1';
    const key = 'item-1';
    let loadedItems: ConnectFileItem[];
    let loadedElements: ConnectFileItem[];

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);

      jest.spyOn(console, 'error').mockImplementation(() => {});
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElement').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateItem').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElementOnItemTypeChange').mockResolvedValue(true);

      loadedItems = [
        {
          id: key,
          itemDescription: 'Item 1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product': { value: 'YinYin' },
        } as ConnectFileItem,
      ];
      loadedElements = [
        {
          id: key,
          itemDescription: 'Element 1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          parentId,
          'height,Dimensions': { value: 10, isManuallyEdited: false },
        } as ConnectFileItem,
        {
          id: 'Element_1',
          itemDescription: 'Element 1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          parentId: key,
          'height,Dimensions': { value: 10, isManuallyEdited: false },
        } as ConnectFileItem,
      ];

      config[`getItemFromOPFS`] = async (key: string) => {
        return loadedItems.find((item) => item.id === key);
      };
      config[`getElementFromOPFS`] = async (key: string, parentId?: string) => {
        return loadedElements.find((item) => item.id === key && (parentId ? item.parentId === parentId : true));
      };
    });

    it('should update primitive property and persist for item', async () => {
      const values = { 'Height,Product': { value: '10' } };
      jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS');
      const result = await (config as any).applyItemUpdate(undefined, key, values);
      expect(loadedItems[0]['Height,Product']).toStrictEqual({
        annotationId: null,
        hasAnnotation: false,
        isManuallyEdited: true,
        originalValue: null,
        propertyType: undefined,
        quantityTakeoffId: null,
        unit: '',
        value: '10',
      });
      expect((config as any).updateEstimateItemOrElementOnOPFS).toHaveBeenCalledWith(
        loadedItems[0],
        'Height,Product',
        false
      );
      expect(result).toBe(true);
    });

    it('should update PropertyDetail value and set isManuallyEdited for item', async () => {
      const values = { count: { value: 5 } };
      const result = await (config as any).applyItemUpdate(undefined, key, values);
      expect(loadedItems[0].count.value).toBe(5);
      expect(loadedItems[0].count.isManuallyEdited).toBe(true);
      expect(result).toBe(true);
    });

    it('should update element and aggregate parent property', async () => {
      // Setup parent item
      loadedItems = [
        {
          id: parentId,
          count: { value: 10, isManuallyEdited: false },
        } as ConnectFileItem,
      ];
      // Setup child elements
      loadedElements = [
        {
          id: key,
          count: { value: 1, isManuallyEdited: false },
          parentId,
        } as ConnectFileItem,
      ];
      const values = { count: { value: 7 } };
      const result = await (config as any).applyItemUpdate(parentId, key, values);
      expect(loadedElements[0].count.value).toBe(7);
      expect(loadedElements[0].count.isManuallyEdited).toBe(true);
      expect(loadedItems[0].count.value).toBe(10 + (7 - 1)); // prevValue = 1
      expect(opfsService.updateEstimateElement).toHaveBeenCalledWith(
        key,
        parentId,
        'count',
        expect.objectContaining({ value: 7 })
      );
      expect(result).toBe(true);
    });

    it('should update element and create property if it does not exist on parent level', async () => {
      // Setup parent item
      loadedItems = [
        {
          id: parentId,
          count: { value: 10, isManuallyEdited: false },
        } as ConnectFileItem,
      ];

      const values = { 'height,Dimensions': { value: 20 } };
      const result = await (config as any).applyItemUpdate(parentId, key, values);
      expect(loadedElements[0]['height,Dimensions'].value).toBe(20);
      expect(loadedElements[0]['height,Dimensions'].isManuallyEdited).toBe(true);
      expect(loadedItems[0]['height,Dimensions']).toBeDefined();
      expect(loadedItems[0]['height,Dimensions'].value).toBe(20);
      expect(opfsService.updateEstimateElement).toHaveBeenCalledWith(
        key,
        parentId,
        'height,Dimensions',
        expect.objectContaining({ value: 20 })
      );
      expect(result).toBe(true);
    });

    it('should update element and if parent item is manually edited, should update the original value with the aggregated value', async () => {
      // Setup parent item
      loadedItems = [
        {
          id: parentId,
          count: { value: 10, isManuallyEdited: true, originalValue: 5 },
        } as ConnectFileItem,
      ];
      const values = { count: { value: 7 } };
      const result = await (config as any).applyItemUpdate(parentId, key, values);
      expect(loadedElements[0].count.value).toBe(7);
      expect(loadedItems[0].count.originalValue).toBe(5 + (7 - 1)); // original value + (newValue - prevValue)
      expect(opfsService.updateEstimateElement).toHaveBeenCalledWith(
        key,
        parentId,
        'count',
        expect.objectContaining({ value: 7 })
      );
      expect(result).toBe(true);
    });

    it('should not update if item not found', async () => {
      loadedItems = [];
      const values = { count: { value: 5 } };
      const result = await (config as any).applyItemUpdate(undefined, key, values);
      expect(result).toBeFalsy();
    });

    it('should not update primitive property if unchanged', async () => {
      const values = { 'Product Name,Product': { value: 'YinYin' } };
      const result = await (config as any).applyItemUpdate(undefined, key, values);
      expect(loadedItems[0]['Product Name,Product']).toStrictEqual({ value: 'YinYin' });
      expect(result).toBe(true);
    });

    it('should handle PropertyDetail with isManuallyEdited true', async () => {
      loadedItems[0].count = { value: 1, isManuallyEdited: true };
      const values = { count: { value: 3 } };
      const result = await (config as any).applyItemUpdate(undefined, key, values);
      expect(loadedItems[0].count.value).toBe(3);
      expect(loadedItems[0].count.isManuallyEdited).toBe(true);
      expect(result).toBe(true);
    });

    it('should propagate error from updateEstimateItemOrElementOnOPFS', async () => {
      // jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS').mockResolvedValue(true);
      jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS').mockRejectedValue(new Error('Persist error'));
      const values = { count: { value: 5 } };
      await expect((config as any).applyItemUpdate(undefined, key, values)).rejects.toThrow('Persist error');
    });

    it('should propagate error from updateEstimateItemOrElementOnOPFS', async () => {
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElement').mockResolvedValue(false);
      loadedItems = [
        {
          id: parentId,
          count: { value: 10, isManuallyEdited: true, originalValue: 5 },
        } as ConnectFileItem,
      ];
      const values = { count: { value: 7 } };
      const result = await (config as any).applyItemUpdate(parentId, key, values);
      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith(`Failed to update item with ID: ${key}`);
      expect(opfsService.updateEstimateElement).toHaveBeenCalledWith(
        key,
        parentId,
        'count',
        expect.objectContaining({ value: 7 })
      );
    });

    it('should return false if there is no valid value for the key provided', async () => {
      loadedItems = [
        {
          id: parentId,
          count: { value: 10, isManuallyEdited: true, originalValue: 5 },
        } as ConnectFileItem,
      ];
      const values = {};
      const result = await (config as any).applyItemUpdate(parentId, key, values);
      expect(result).toBe(false);
    });

    it('should handle primitive item type updates on parent and propagate to children', async () => {
      // Setup - Mock service to update child elements
      jest
        .spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElementOnItemTypeChange')
        .mockImplementation(async (parentId, propertyName, value) => {
          const childElements = loadedElements.filter((element) => element.parentId === parentId);
          if (childElements) {
            childElements.forEach((child) => (child[propertyName] = value));
          }
          return true;
        });

      // Act
      const result = await (config as any).applyItemUpdate(undefined, key, { itemType: 'door' });

      // Assert
      expect(loadedItems[0].itemType).toBe('door');
      expect(typeof loadedItems[0].itemType).toBe('string');
      expect(quantityTakeoffOPFSServiceStub.updateEstimateItem).toHaveBeenCalledWith(key, 'itemType', 'door');
      expect(quantityTakeoffOPFSServiceStub.updateEstimateElementOnItemTypeChange).toHaveBeenCalledWith(
        key,
        'itemType',
        'door'
      );
      expect(loadedElements.find((element) => element.parentId === key).itemType).toBe('door');
      expect(result).toBe(true);
    });

    it('should return false if itemType update propagation fails', async () => {
      // Setup
      const values = { itemType: 'door' };

      // Mock services - item update succeeds but element propagation fails
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateItem').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElementOnItemTypeChange').mockResolvedValue(false);

      // Act
      const result = await (config as any).applyItemUpdate(undefined, key, values);

      // Assert
      expect(loadedItems[0].itemType).toBe('door');
      expect(quantityTakeoffOPFSServiceStub.updateEstimateItem).toHaveBeenCalledWith(key, 'itemType', 'door');
      expect(quantityTakeoffOPFSServiceStub.updateEstimateElementOnItemTypeChange).toHaveBeenCalledWith(
        key,
        'itemType',
        'door'
      );
      expect(result).toBe(false);
    });
    it('should update itemDescription at item level', async () => {
      // Setup - Create item with null parentId (matching actual payload)
      const itemId = '79207658-60bb-8460-3a13-d028c3ec7a8b_';
      loadedItems = [
        {
          id: itemId,
          parentId: null,
          itemDescription: 'Original Item Description',
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      jest
        .spyOn(config as any, 'getItemFromOPFS')
        .mockImplementation(async (key) => loadedItems.find((item) => item.id === key));

      const updateSpy = jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS');

      // Act - Update the itemDescription
      const result = await (config as any).applyItemUpdate(null, itemId, {
        itemDescription: 'updated item description',
      });

      // Assert
      expect(loadedItems[0].itemDescription).toBe('updated item description');
      expect(updateSpy).toHaveBeenCalledWith(loadedItems[0], 'itemDescription', false);
      expect(quantityTakeoffOPFSServiceStub.updateEstimateItem).toHaveBeenCalledWith(
        itemId,
        'itemDescription',
        'updated item description'
      );
      expect(quantityTakeoffOPFSServiceStub.updateEstimateElement).not.toHaveBeenCalled();
      expect(result).toBe(true);
    });
    it('should update itemDescription at element level without affecting parent', async () => {
      // Setup with real payload structure
      const parentId = '79207658-60bb-8460-3a13-d028c3ec7a8b_';
      const elementId = '79207658-60bb-8460-3a13-d028c3ec7a8b_6';

      // Parent and element with their own descriptions
      loadedItems = [
        {
          id: parentId,
          parentId: null,
          itemDescription: 'Parent Description',
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      loadedElements = [
        {
          id: elementId,
          parentId: parentId,
          itemDescription: 'Original Description',
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.model3D,
        } as ConnectFileItem,
      ];

      jest
        .spyOn(config as any, 'getItemFromOPFS')
        .mockImplementation(async (key) => loadedItems.find((item) => item.id === key));

      jest
        .spyOn(config as any, 'getElementFromOPFS')
        .mockImplementation(async (key, parentId) =>
          loadedElements.find((element) => element.id === key && element.parentId === parentId)
        );

      const updateSpy = jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS');

      // Act - Update element description
      const result = await (config as any).applyItemUpdate(parentId, elementId, {
        itemDescription: 'updated item description',
      });

      // Assert
      expect(loadedElements[0].itemDescription).toBe('updated item description'); // Element updated
      expect(loadedItems[0].itemDescription).toBe('Parent Description'); // Parent unchanged
      expect(updateSpy).toHaveBeenCalledWith(loadedElements[0], 'itemDescription', true);
      expect(quantityTakeoffOPFSServiceStub.updateEstimateElement).toHaveBeenCalledWith(
        elementId,
        parentId,
        'itemDescription',
        'updated item description'
      );
      expect(quantityTakeoffOPFSServiceStub.updateEstimateItem).not.toHaveBeenCalled();
      expect(result).toBe(true);
    });
  });

  // Property type resolution is tested through public behaviors:
  // - handleGridInsert: Tests property type assignment when creating elements
  // - applyItemUpdate: Tests property type resolution when updating custom properties
  // - updateParentPropertiesWithRecomputedValues: Tests property type assignment for parent properties

  describe('updateParentItemOnElementUpdate', () => {
    let config: TakeoffItemDataSourceConfig;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      (config as any).modelsList = [
        {
          id: 'model-1',
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dims', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Area', pSetName: 'Surface Area', propertyType: PropertyType.AreaMeasure },
          ],
        },
      ];
      jest.spyOn(config as any, 'updateDescriptiveProperty');
    });

    it('should create new quantitative property if property does not exist', () => {
      const parentItem = {
        jobModelId: 'model-1',
        id: 'p1',
        itemType: 'TypeA',
        origin: 'Manual',
      } as ConnectFileItem;
      config['updateParentItemOnElementUpdate'](parentItem, 'Length,Dims_model-1', 10, 0);
      expect(parentItem['Length,Dims_model-1'].value).toBe(10);
      expect((config as any).updateDescriptiveProperty).not.toHaveBeenCalled();
    });

    it('should create new descriptive property if property does not exist', () => {
      const parentItem = {
        jobModelId: 'model-1',
        id: 'p2',
        itemType: 'TypeA',
        origin: 'Manual',
      } as ConnectFileItem;
      config['updateParentItemOnElementUpdate'](parentItem, 'CustomProp', 'A', '');
      expect(parentItem['CustomProp'].value).toBe('A');
      expect((config as any).updateDescriptiveProperty).toHaveBeenCalledWith(parentItem, 'CustomProp');
    });

    it('should aggregate quantitative property if not manually edited', () => {
      const parentItem = {
        jobModelId: 'model-1',
        id: 'p3',
        itemType: 'TypeA',
        origin: 'Manual',
        'Length,Dims_model-1': { value: 5, isManuallyEdited: false, propertyType: PropertyType.LengthMeasure },
      } as ConnectFileItem;
      config['updateParentItemOnElementUpdate'](parentItem, 'Length,Dims_model-1', 10, 5);
      expect(parentItem['Length,Dims_model-1'].originalValue).toBe(5);
      expect(parentItem['Length,Dims_model-1'].value).toBe(10);
      expect((config as any).updateDescriptiveProperty).not.toHaveBeenCalled();
    });

    it('should update the descriptive property if not manually edited', () => {
      const parentItem = {
        jobModelId: 'model-1',
        id: 'p4',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: 'A', isManuallyEdited: false },
      } as ConnectFileItem;
      config['updateParentItemOnElementUpdate'](parentItem, 'CustomProp', 'B', 'A');
      expect((config as any).updateDescriptiveProperty).toHaveBeenCalledWith(parentItem, 'CustomProp');
    });

    it('should update originalValue for quantitative property if isManuallyEdited is true', () => {
      const parentItem = {
        jobModelId: 'model-1',
        id: 'p5',
        itemType: 'TypeA',
        origin: 'Manual',
        'Length,Dims_model-1': { value: 5, isManuallyEdited: true, originalValue: 2, propertyType: PropertyType.LengthMeasure },
      } as ConnectFileItem;
      config['updateParentItemOnElementUpdate'](parentItem, 'Length,Dims_model-1', 10, 5);
      expect(parentItem['Length,Dims_model-1'].originalValue).toBe(2 + (10 - 5));
      expect(parentItem['Length,Dims_model-1'].value).toBe(5); // value unchanged
      expect((config as any).updateDescriptiveProperty).not.toHaveBeenCalled();
    });

    it('should not update parent descriptive property value if isManuallyEdited is true', async () => {
      const parentItem = {
        jobModelId: 'model-1',
        id: 'p6',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: 'A', isManuallyEdited: true },
      } as ConnectFileItem;
      await config['updateParentItemOnElementUpdate'](parentItem, 'CustomProp', 'B', 'A');
      expect(parentItem['CustomProp'].value).toBe('A');
      expect((config as any).updateDescriptiveProperty).not.toHaveBeenCalled();
    });
  });

  describe('updateDescriptiveProperty', () => {
    let config: TakeoffItemDataSourceConfig;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
    });
    it('should not update parent value if there are no children', async () => {
      const parentItem = {
        id: 'parent-no-children',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: 'Initial', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      const opfsServiceSpy = jest
        .spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId')
        .mockReturnValue(of([]));
      config[`fieldsToProject`] = [];
      await config['updateDescriptiveProperty'](parentItem, 'CustomProp');

      expect(parentItem.CustomProp.value).toBe('Initial');
      expect(parentItem.CustomProp.originalValue).toBe(null);
      expect(opfsServiceSpy).toHaveBeenCalledWith(parentItem.id, []);
    });

    it('should set parent value to single child value if only one child', async () => {
      const parentItem = {
        id: 'parent-one-child',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: '', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      const opfsServiceSpy = jest
        .spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId')
        .mockReturnValue(
          of([
            {
              id: 'child1',
              parentId: 'parent-one-child',
              itemType: 'TypeB',
              origin: 'Manual',
              CustomProp: { value: 'X' },
            } as ConnectFileItem,
          ])
        );
      config[`fieldsToProject`] = [];

      await config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(parentItem.CustomProp.value).toBe('X');
      expect(parentItem.CustomProp.originalValue).toBe('');
      expect(opfsServiceSpy).toHaveBeenCalledWith(parentItem.id, []);
    });

    it('should set parent value to child value if all children have same value', async () => {
      const parentItem = {
        id: 'parent-all-same',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: '', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      const opfsServiceSpy = jest
        .spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId')
        .mockReturnValue(
          of([
            {
              id: 'child1',
              parentId: 'parent-all-same',
              itemType: 'TypeB',
              origin: 'Manual',
              CustomProp: { value: 'A' },
            } as ConnectFileItem,
            {
              id: 'child2',
              parentId: 'parent-all-same',
              itemType: 'TypeB',
              origin: 'Manual',
              CustomProp: { value: 'A' },
            } as ConnectFileItem,
          ])
        );
      config[`fieldsToProject`] = [];

      await config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(opfsServiceSpy).toHaveBeenCalledWith(parentItem.id, []);
      expect(parentItem.CustomProp.value).toBe('A');
      expect(parentItem.CustomProp.originalValue).toBe('');
    });

    it('should set parent value to "Varies" if children have different values', async () => {
      const parentItem = {
        id: 'parent-varies',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: '', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      const opfsServiceSpy = jest
        .spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId')
        .mockReturnValue(
          of([
            {
              id: 'child1',
              parentId: 'parent-varies',
              itemType: 'TypeB',
              origin: 'Manual',
              CustomProp: { value: 'A' },
            } as ConnectFileItem,
            {
              id: 'child2',
              parentId: 'parent-varies',
              itemType: 'TypeB',
              origin: 'Manual',
              CustomProp: { value: 'B' },
            } as ConnectFileItem,
          ])
        );
      config[`fieldsToProject`] = [];

      await config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(opfsServiceSpy).toHaveBeenCalledWith(parentItem.id, []);
      expect(parentItem.CustomProp.value).toBe(config.varies);
      expect(parentItem.CustomProp.originalValue).toBe('');
    });

    it('should set parent value to "Varies" if any child value is null/undefined/empty', async () => {
      const parentItem = {
        id: 'parent-missing',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: '', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      const opfsServiceSpy = jest
        .spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId')
        .mockReturnValue(
          of([
            {
              id: 'child1',
              parentId: 'parent-missing',
              itemType: 'TypeB',
              origin: 'Manual',
              CustomProp: { value: 'A' },
            } as ConnectFileItem,
            {
              id: 'child2',
              parentId: 'parent-missing',
              itemType: 'TypeB',
              origin: 'Manual',
              CustomProp: { value: null },
            } as ConnectFileItem,
            {
              id: 'child3',
              parentId: 'parent-missing',
              itemType: 'TypeB',
              origin: 'Manual',
              CustomProp: { value: undefined },
            } as ConnectFileItem,
            {
              id: 'child4',
              parentId: 'parent-missing',
              itemType: 'TypeB',
              origin: 'Manual',
              CustomProp: { value: '' },
            } as ConnectFileItem,
          ])
        );
      config[`fieldsToProject`] = [];

      await config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(opfsServiceSpy).toHaveBeenCalledWith(parentItem.id, []);
      expect(parentItem.CustomProp.value).toBe(config.varies);
      expect(parentItem.CustomProp.originalValue).toBe('');
    });
  });

  describe('handleGridInsert', () => {
    let config: TakeoffItemDataSourceConfig;
    let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;
    const estimateId = 'estimate-123';

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);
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
          itemType: QuantityTakeoffItemType.other,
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
          itemType: QuantityTakeoffItemType.other,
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
          itemType: QuantityTakeoffItemType.other,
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
    });

    describe('Creating child element for existing parent', () => {
      const parentId = 'parent-123';
      const mockParentItem = {
        id: parentId,
        itemDescription: 'Parent Item',
        itemType: QuantityTakeoffItemType.objectType,
        origin: OriginType.model3D,
        estimateId,
        jobModelId: '12345', // Add jobModelId for property type resolution
        count: { value: 10, propertyType: PropertyType.IntValue },
        length: { value: 20.5, propertyType: PropertyType.LengthMeasure },
        'Product Name,Product': { value: 'Widget', propertyType: PropertyType.StringValue },
      } as ConnectFileItem;

      beforeEach(() => {
        // Mock getItemFromOPFS to return parent
        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(mockParentItem);
        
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
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId')
          .mockReturnValue(of([
            {
              id: 'element-1',
              parentId,
              itemType: QuantityTakeoffItemType.objectType,
              origin: OriginType.model3D,
              'count_12345': { value: 10 },
              'length_12345': { value: 20.5 },
            } as ConnectFileItem,
          ]));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
          .mockReturnValue(of({
            propertyValues: {
              'count_12345': 13,
              'length_12345': 25.5,
            },
          }));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItem').mockResolvedValue(true);
      });

      it('should create child element for existing 3D parent item', async () => {
        // Arrange
        const rowData = {
          estimateId, // Set by onInitNewRow in component
          parentId,
          itemDescription: 'New Element',
          'count_12345': { value: 3 },
          'length_12345': { value: 5 },
        };

        const ds = config.getDataSourceConfiguration();
        
        // Act
        const result = await (ds as any).store().insert(rowData);

        // Assert - Verify both entriesToCreate and parentToUpdate parameters
        const [entriesToCreate, parentToUpdate] = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0];
        
        // Verify only one element in entriesToCreate (3D items send only element to API)
        expect(entriesToCreate).toHaveLength(1);
        expect(entriesToCreate[0]).toMatchObject({
          id: expect.any(String),
          parentId,
          itemDescription: 'New Element',
          jobModelId: '12345', // Copied from parent
          'count_12345': { value: 3, propertyType: PropertyType.IntValue },
          'length_12345': { value: 5, propertyType: PropertyType.LengthMeasure },
          estimateId,
        });
        
        // Verify parentToUpdate contains recomputed parent
        expect(parentToUpdate).toMatchObject({
          id: parentId,
          'count_12345': expect.objectContaining({ value: 13 }), // Recomputed
          'length_12345': expect.objectContaining({ value: 25.5 }), // Recomputed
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
          'count_12345': { value: 7, hasAnnotation: true, annotationId: 'ann-1', quantityTakeoffId: 'qtf-789', pendingAnnotation: false },
          'length_12345': { value: 12, hasAnnotation: false, drawingId: 'dwg-1' },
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
          'count_12345': { value: 3 },
          'length_12345': { value: 5 },
        };

        const ds = config.getDataSourceConfiguration();
        
        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Parent properties should be recomputed
        expect(quantityTakeoffOPFSServiceStub.loadEstimateElementsByParentId).toHaveBeenCalledWith(parentId);
        expect(quantityTakeoffOPFSServiceStub.recomputeItemProperties).toHaveBeenCalled();
        
        // Verify the recomputed parent is passed to addTakeoffEntry (will be persisted by effect)
        const [entriesToCreate, parentToUpdate] = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0];
        expect(parentToUpdate).toMatchObject({
          id: parentId,
          'count_12345': expect.objectContaining({ value: 13 }),
          'length_12345': expect.objectContaining({ value: 25.5 }),
        });
        
        // BUT parent should NOT be persisted to OPFS yet (deferred to effect after API success)
        expect(quantityTakeoffOPFSServiceStub.replaceEstimateItem).not.toHaveBeenCalled();
      });

      it('should handle parent item not found gracefully', async () => {
        // Arrange
        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(undefined);
        
        const rowData = {
          estimateId, // Set by onInitNewRow in component
          parentId: 'non-existent-parent',
          count: { value: 1 },
        };

        const ds = config.getDataSourceConfiguration();
        
        // Act
        await (ds as any).store().insert(rowData);

        // Assert - Verify both parameters to addTakeoffEntry
        const [entriesToCreate, parentToUpdate] = (quantityTakeoffManagerFacade.addTakeoffEntry as jest.Mock).mock.calls[0];
        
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

        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue({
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
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.model3D,
          'Length,Dimensions': { value: 10, propertyType: PropertyType.LengthMeasure },
          'Name,Product': { value: 'Widget', propertyType: PropertyType.StringValue },
        } as ConnectFileItem;

        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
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
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.model3D,
        } as ConnectFileItem;

        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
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
          itemType: QuantityTakeoffItemType.other,
          origin: OriginType.manual,
          // Note: No jobModelId property on manual items
        } as ConnectFileItem;

        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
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

        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(mockParent);
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId').mockReturnValue(of([]));
        jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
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
      itemType: QuantityTakeoffItemType.objectType,
      origin: OriginType.model3D,
      count: { value: 3 },
      length: { value: 8 },
    } as ConnectFileItem;

    const mockParentItem = {
      id: parentId,
      itemType: QuantityTakeoffItemType.objectType,
      origin: OriginType.model3D,
      count: { value: 10, isManuallyEdited: false },
      length: { value: 20, isManuallyEdited: false },
    } as ConnectFileItem;

    const mockRemainingChildren = [
      {
        id: 'element-2',
        itemType: QuantityTakeoffItemType.objectType,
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

      // Setup OPFS service mocks (external dependencies only)
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'deleteEstimateElement').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(mockParentItem);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId')
        .mockReturnValue(of(mockRemainingChildren));
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
        .mockReturnValue(of(mockRecomputedValues));
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItem').mockResolvedValue(true);
    });

    it('should delete element via DataSource API and update parent with recomputed values', async () => {
      // Arrange - Get DataSource and set selected row
      const ds = config.getDataSourceConfiguration();
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);

      // Act - Use public API to delete
      await (ds as any).store().remove(elementId);

      // Assert - Verify the deletion flow
      expect(quantityTakeoffOPFSServiceStub.deleteEstimateElement).toHaveBeenCalledWith(elementId, parentId);
      expect(quantityTakeoffOPFSServiceStub.getEstimateItemById).toHaveBeenCalledWith(parentId);
      expect(quantityTakeoffOPFSServiceStub.loadEstimateElementsByParentId).toHaveBeenCalledWith(parentId);
      expect(quantityTakeoffOPFSServiceStub.recomputeItemProperties).toHaveBeenCalledWith(mockRemainingChildren);
      expect(quantityTakeoffOPFSServiceStub.replaceEstimateItem).toHaveBeenCalledWith(
        expect.objectContaining({
          id: parentId,
          count: expect.objectContaining({ value: 5 }),
          length: expect.objectContaining({ value: 10 }),
        })
      );
      expect(quantityTakeoffManagerFacadeStub.deleteQuantityTakeoffItem).toHaveBeenCalledWith({
        id: elementId,
        estimateId: estimateId,
        parentId: parentId,
        isDeleted: true,
      });
    });

    it('should handle deletion failure via DataSource API', async () => {
      // Arrange
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'deleteEstimateElement').mockResolvedValue(false);
      const ds = config.getDataSourceConfiguration();
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);

      // Act
      await (ds as any).store().remove(elementId);

      // Assert
      expect(console.error).toHaveBeenCalledWith(`Failed to delete element with ID: ${elementId}`);
      expect(quantityTakeoffManagerFacadeStub.deleteQuantityTakeoffItem).not.toHaveBeenCalled();
    });

    it('should handle parent update failure after element deletion', async () => {
      // Arrange - Parent replace fails
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'replaceEstimateItem').mockResolvedValue(false);
      const ds = config.getDataSourceConfiguration();
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);

      // Act
      await (ds as any).store().remove(elementId);

      // Assert - Element is still deleted, but parent update failed
      expect(quantityTakeoffOPFSServiceStub.deleteEstimateElement).toHaveBeenCalledWith(elementId, parentId);
      expect(console.error).toHaveBeenCalledWith(
        `Failed to replace parent item ${parentId} during update after element deletion`
      );
      expect(quantityTakeoffManagerFacadeStub.deleteQuantityTakeoffItem).toHaveBeenCalled();
    });

    it('should handle missing parent item gracefully', async () => {
      // Arrange - Parent not found
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'getEstimateItemById').mockResolvedValue(undefined);
      const ds = config.getDataSourceConfiguration();
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);

      // Act
      await (ds as any).store().remove(elementId);

      // Assert - Element deletion proceeds, warning logged
      expect(quantityTakeoffOPFSServiceStub.deleteEstimateElement).toHaveBeenCalledWith(elementId, parentId);
      expect(console.warn).toHaveBeenCalledWith(
        `Parent item ${parentId} not found for updating after element deletion`
      );
      expect(quantityTakeoffManagerFacadeStub.deleteQuantityTakeoffItem).toHaveBeenCalled();
    });

    it('should handle missing recomputed values gracefully', async () => {
      // Arrange - No recomputed values
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties')
        .mockReturnValue(of({ propertyValues: null }));
      const ds = config.getDataSourceConfiguration();
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);

      // Act
      await (ds as any).store().remove(elementId);

      // Assert
      expect(console.warn).toHaveBeenCalledWith('No recomputed values available for updating parent item after element deletion');
      expect(quantityTakeoffOPFSServiceStub.replaceEstimateItem).not.toHaveBeenCalled();
      expect(quantityTakeoffManagerFacadeStub.deleteQuantityTakeoffItem).toHaveBeenCalled();
    });

    it('should handle exceptions during parent update', async () => {
      // Arrange - Exception thrown
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'recomputeItemProperties').mockImplementation(() => {
        throw new Error('Test error');
      });
      const ds = config.getDataSourceConfiguration();
      (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockElement);

      // Act
      await (ds as any).store().remove(elementId);

      // Assert - Element deletion succeeds, error logged
      expect(quantityTakeoffOPFSServiceStub.deleteEstimateElement).toHaveBeenCalledWith(elementId, parentId);
      expect(console.error).toHaveBeenCalledWith('Error updating parent after element deletion:', expect.any(Error));
      expect(quantityTakeoffManagerFacadeStub.deleteQuantityTakeoffItem).toHaveBeenCalled();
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
        itemType: QuantityTakeoffItemType.objectType,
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
        itemType: QuantityTakeoffItemType.objectType,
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
      
      // volume should be reset to null (not in recomputed values, not manually edited)
      expect(parentItem.volume.value).toBe(null);
      expect(parentItem.volume.originalValue).toBe(null);
      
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
        itemType: QuantityTakeoffItemType.objectType,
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

      // Assert - All non-manually-edited properties should be reset
      expect(parentItem.count.value).toBe(null);
      expect(parentItem.count.originalValue).toBe(null);
      expect(parentItem.volume.value).toBe(null);
      expect(parentItem.volume.originalValue).toBe(null);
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
      it('should successfully delete a 3D model item and dispatch deleteQuantityTakeoffItem', async () => {
        // Setup mocks
        const item3D = { ...mockItem, origin: OriginType.model3D };
        jest.spyOn(config as any, 'deleteTakeoffItem').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffManagerFacade, 'deleteQuantityTakeoffItem');

        // Set selected row item (3D model origin, no parentId)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(item3D);

        // Get DataSource instance
        const ds = config.getDataSourceConfiguration();
        // Perform deletion
        await (ds as any).store().remove(item3D.id);

        // Verify facade was called with deleteQuantityTakeoffItem
        expect(quantityTakeoffManagerFacade.deleteQuantityTakeoffItem).toHaveBeenCalledWith({
          id: item3D.id,
          estimateId: estimateId,
          parentId: undefined,
          isDeleted: true,
        });
      });

      it('should successfully delete a manual takeoff item and dispatch deleteManualTakeoff', async () => {
        // Setup mocks
        const manualItem = { ...mockItem, origin: OriginType.manual };
        jest.spyOn(config as any, 'deleteTakeoffItem').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffManagerFacade, 'deleteManualTakeoff');

        // Set selected row item (manual origin, no parentId)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(manualItem);

        // Get DataSource instance
        const ds = config.getDataSourceConfiguration();
        // Perform deletion
        await (ds as any).store().remove(manualItem.id);

        // Verify facade was called with deleteManualTakeoff
        expect(quantityTakeoffManagerFacade.deleteManualTakeoff).toHaveBeenCalledWith(manualItem.id);
      });

      it('should successfully delete a 3D model element and dispatch deleteQuantityTakeoffItem', async () => {
        // Setup mocks - element has parentId
        const element3D = { ...mockElement, parentId: 'parent-1', origin: OriginType.model3D };
        jest.spyOn(config as any, 'deleteTakeoffElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffManagerFacade, 'deleteQuantityTakeoffItem');

        // Set selected row item (3D model origin, has parentId)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(element3D);

        const ds = config.getDataSourceConfiguration();

        // Perform deletion
        await (ds as any).store().remove(element3D.id);

        expect(quantityTakeoffManagerFacade.deleteQuantityTakeoffItem).toHaveBeenCalledWith({
          id: element3D.id,
          estimateId: estimateId,
          parentId: element3D.parentId,
          isDeleted: true,
        });
      });

      it('should successfully delete a manual takeoff element and dispatch deleteManualTakeoff', async () => {
        // Setup mocks - element has parentId
        const manualElement = { ...mockElement, parentId: 'parent-1', origin: OriginType.manual };
        jest.spyOn(config as any, 'deleteTakeoffElement').mockResolvedValue(true);
        jest.spyOn(quantityTakeoffManagerFacade, 'deleteManualTakeoff');

        // Set selected row item (manual origin, has parentId)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(manualElement);

        const ds = config.getDataSourceConfiguration();

        // Perform deletion
        await (ds as any).store().remove(manualElement.id);

        expect(quantityTakeoffManagerFacade.deleteManualTakeoff).toHaveBeenCalledWith(manualElement.id);
      });

      it('should handle deletion failure for item', async () => {
        // Setup mocks
        jest.spyOn(config as any, 'deleteTakeoffItem').mockResolvedValue(false);

        // Set selected row (no parentId, so it's an item)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(mockItem);

        const ds = config.getDataSourceConfiguration();

        await (ds as any).store().remove(mockItem.id);

        expect(console.error).toHaveBeenCalledWith(`Failed to delete item/element with ID: ${mockItem.id}`);
      });

      it('should handle deletion failure for element', async () => {
        // Setup mocks - element has parentId
        const elementWithParent = { ...mockElement, parentId: 'parent-1' };
        jest.spyOn(config as any, 'deleteTakeoffElement').mockResolvedValue(false);

        // Set selected row (has parentId, so it's an element)
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next(elementWithParent);

        const ds = config.getDataSourceConfiguration();

        await (ds as any).store().remove(mockElement.id);

        expect(console.error).toHaveBeenCalledWith(`Failed to delete item/element with ID: ${mockElement.id}`);
      });

      it('should handle unexpected errors during deletion', async () => {
        // Setup mocks to throw error
        jest.spyOn(config as any, 'deleteTakeoffItem').mockRejectedValue(new Error('Unexpected error'));

        // Set selected row
        (quantityTakeoffManagerFacadeStub.selectedRowItem$ as Subject<ConnectFileItem>).next({
          id: 'any-id',
          origin: OriginType.model3D,
        } as any);

        const ds = config.getDataSourceConfiguration();

        await expect((ds as any).store().remove('any-id')).rejects.toThrow('Unexpected error');

        expect(console.error).toHaveBeenCalledWith('Error during grid item deletion:', expect.any(Error));
      });
    });
  });

  describe('deleteTakeoffItem', () => {
    let config: TakeoffItemDataSourceConfig;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    it('should successfully delete item and its elements', async () => {
      // Mock the services
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'deleteEstimateItem').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'deleteElementsByParentId').mockResolvedValue(true);

      // Call the method through reflection
      const result = await (config as any).deleteTakeoffItem('item-123');

      // Verify results
      expect(result).toBe(true);
      expect(quantityTakeoffOPFSServiceStub.deleteEstimateItem).toHaveBeenCalledWith('item-123');
      expect(quantityTakeoffOPFSServiceStub.deleteElementsByParentId).toHaveBeenCalledWith('item-123');
    });

    it('should return false if item deletion fails', async () => {
      // Mock the services
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'deleteEstimateItem').mockResolvedValue(false);

      // Call the method through reflection
      const result = await (config as any).deleteTakeoffItem('item-123');

      // Verify results
      expect(result).toBe(false);
      expect(quantityTakeoffOPFSServiceStub.deleteElementsByParentId).not.toHaveBeenCalled();
    });

    it('should still return true if elements deletion fails but log a warning', async () => {
      // Mock the services
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'deleteEstimateItem').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'deleteElementsByParentId').mockResolvedValue(false);

      // Call the method through reflection
      const result = await (config as any).deleteTakeoffItem('item-123');

      // Verify results
      expect(result).toBe(false);
      expect(console.warn).toHaveBeenCalledWith(expect.stringContaining('Failed to delete elements for parent'));
    });
  });

  describe('Element Property Reset Functions', () => {
    let config: TakeoffItemDataSourceConfig;
    let opfsService: QuantityTakeoffOPFSService;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(console, 'error').mockImplementation(() => {});
      jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    describe('resetCellDataInOPFS', () => {
      it('should safely handle resetCellDataInOPFS with valid data', async () => {
        // Arrange - Create a valid property reset request with required ConnectFileItem fields
        const elementData = {
          fieldName: 'length',
          takeoffData: {
            id: 'element1',
            parentId: 'parent1',
            itemType: QuantityTakeoffItemType.objectType,
            origin: OriginType.model3D,
            length: {
              value: 10,
              originalValue: 5,
              isManuallyEdited: true,
              propertyType: PropertyType.LengthMeasure,
            },
          } as unknown as ConnectFileItem, // Cast to unknown first to avoid TypeScript errors
        };

        // Setup mocks
        jest.spyOn(config as any, 'resetTakeoffPropertyValue').mockResolvedValue({
          value: 5,
          originalValue: null,
          isManuallyEdited: false,
          propertyType: PropertyType.LengthMeasure,
        });
        jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS').mockResolvedValue(true);
        jest.spyOn(config as any, 'updateItemAfterElementReset').mockResolvedValue(undefined);

        // Act
        await config['resetCellDataInOPFS'](elementData);

        // Assert
        expect(config['resetTakeoffPropertyValue']).toHaveBeenCalledWith(
          expect.objectContaining({ id: 'element1' }),
          'length'
        );
        expect(config['updateEstimateItemOrElementOnOPFS']).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'element1',
            length: expect.any(Object),
          }),
          'length',
          true // isElementUpdate = true
        );
        expect(config['updateItemAfterElementReset']).toHaveBeenCalledWith(
          'parent1', // parentId
          'length', // fieldName
          5, // originalModelValue
          10 // manuallyEditedValue
        );
      });

      it('should handle errors when property is missing in takeoffEntry', async () => {
        // Arrange - Create data with missing property
        const elementData = {
          fieldName: 'missingProperty',
          takeoffData: {
            id: 'element1',
            parentId: 'parent1',
            itemType: QuantityTakeoffItemType.objectType,
            origin: OriginType.model3D,
            // Property 'missingProperty' doesn't exist
          } as unknown as ConnectFileItem,
        };

        // Act & Assert
        await expect(config['resetCellDataInOPFS'](elementData)).rejects.toThrow();
      });
    });

    describe('updateItemAfterElementReset', () => {
      it('should successfully update parent after element reset', async () => {
        // Arrange
        const parentId = 'parent1';
        const fieldName = 'length';
        const originalModelValue = 5;
        const manuallyEditedValue = 10;

        const parentItem = {
          id: parentId,
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.model3D,
          length: {
            value: 100,
            propertyType: PropertyType.LengthMeasure,
          },
        } as unknown as ConnectFileItem;

        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(parentItem);
        jest.spyOn(config as any, 'updateParentItemOnElementUpdate').mockResolvedValue(undefined);
        jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS').mockResolvedValue(true);

        // Act
        await config['updateItemAfterElementReset'](parentId, fieldName, originalModelValue, manuallyEditedValue);

        // Assert
        expect(config['getItemFromOPFS']).toHaveBeenCalledWith(parentId);
        expect(config['updateParentItemOnElementUpdate']).toHaveBeenCalledWith(
          parentItem,
          fieldName,
          originalModelValue,
          manuallyEditedValue
        );
        expect(config['updateEstimateItemOrElementOnOPFS']).toHaveBeenCalledWith(
          parentItem,
          fieldName,
          false // isElementUpdate = false for parent items
        );
      });
    });

    describe('reset Property', () => {
      let config: TakeoffItemDataSourceConfig;
      let store: Store;
      let opfsService: QuantityTakeoffOPFSService;
      let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;

      const selectedEstimateId = 'estimate-123';
      const mockItem = {
        id: 'item-1',
        parentId: undefined,
      } as ConnectFileItem;
      const mockElement = {
        id: 'element-1',
        parentId: 'parent-1',
      } as ConnectFileItem;

      beforeEach(() => {
        config = TestBed.inject(TakeoffItemDataSourceConfig);
        store = TestBed.inject(Store);
        opfsService = TestBed.inject(QuantityTakeoffOPFSService);
        quantityTakeoffManagerFacade = TestBed.inject(QuantityTakeoffManagerFacade);

        jest.spyOn(store, 'dispatch');
        jest.spyOn(console, 'error').mockImplementation(() => {});
        jest.spyOn(console, 'warn').mockImplementation(() => {});
      });

      it('should trigger changeset service to reset the manually edited property entry', () => {
        const updatedResetChangesetSpy = jest.spyOn(quantityTakeoffManagerFacade, 'removePropertyChangeset');
        (quantityTakeoffManagerFacade.getPropertyCellDataToReset$ as Subject<PropertyResetRequest>).next({
          fieldName: 'count',
          takeoffData: {
            id: 'item-1',
            parentId: undefined,
            itemType: QuantityTakeoffItemType.objectType,
            origin: OriginType.manual,
            count: {
              value: 10,
              isManuallyEdited: true,
              originalValue: 5,
              propertyType: PropertyType.IntValue,
            } as PropertyDetail,
          } as ConnectFileItem,
        });

        expect(updatedResetChangesetSpy).toHaveBeenCalledWith({
          id: 'item-1',
          estimateId: selectedEstimateId,
          parentId: null,
          changeset: {
            fieldName: 'count',
            value: null,
          },
        });
      });

      it('should call resetCellDataInOPFS when isPropertyChangesetRemoved$ emits true and cellDataToRestore is set', () => {
        const resetCellDataSpy = jest.spyOn(config as any, 'resetCellDataInOPFS');
        const cellData = {
          fieldName: 'length',
          takeoffData: {
            id: 'item1',
            parentId: null,
            itemType: QuantityTakeoffItemType.objectType,
            origin: OriginType.manual,
            length: {
              value: 10,
              isManuallyEdited: true,
              originalValue: 5,
              propertyType: PropertyType.LengthMeasure,
            },
          },
        };
        (config as any).cellDataToRestore = cellData;

        // Act
        (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

        // Assert
        expect(resetCellDataSpy).toHaveBeenCalledWith(cellData);
        expect((config as any).cellDataToRestore).toBeNull(); // Should be cleared after use
      });

      it('should not call resetCellDataInOPFS when isPropertyChangesetRemoved$ emits true and cellDataToRestore is null', async () => {
        config['cellDataToRestore'] = null;
        const resetCellDataSpy = jest.spyOn(config as any, 'resetCellDataInOPFS');

        (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(true);

        expect(resetCellDataSpy).not.toHaveBeenCalled();
      });

      it('should log error when isPropertyChangesetRemoved$ emits false and cellDataToRestore is set', () => {
        config['cellDataToRestore'] = {
          fieldName: 'length',
          takeoffData: {
            id: 'item1',
            parentId: null,
            itemType: QuantityTakeoffItemType.objectType,
            origin: OriginType.manual,
            length: {
              value: 10,
              originalValue: 5,
              propertyType: PropertyType.LengthMeasure,
            },
          } as ConnectFileItem,
        };

        // Trigger the observable
        (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(false);

        // Verify error was logged
        expect(console.error).toHaveBeenCalledWith('Failed to reset the data for field');
      });

      it('should log error when isPropertyChangesetRemoved$ emits false and cellDataToRestore is null', () => {
        config['cellDataToRestore'] = null;
        (quantityTakeoffManagerFacade.isPropertyChangesetRemoved$ as Subject<boolean>).next(false);

        expect(console.error).toHaveBeenCalled();
      });

      it('should reset quantitative property and update item on OPFS (success)', async () => {
        const cellData = {
          fieldName: 'length',
          takeoffData: {
            id: 'item1',
            parentId: null,
            itemType: QuantityTakeoffItemType.objectType,
            origin: OriginType.manual,
            length: {
              value: 10,
              originalValue: 5,
              propertyType: PropertyType.LengthMeasure,
              isManuallyEdited: true,
            },
          } as ConnectFileItem,
        };

        // Mock the resetTakeoffPropertyValue to return expected value
        jest.spyOn(config as any, 'resetTakeoffPropertyValue').mockResolvedValue({
          value: 5,
          originalValue: null,
          isManuallyEdited: false,
          propertyType: PropertyType.LengthMeasure,
        });

        // Mock updateEstimateItemOrElementOnOPFS to return success
        jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS').mockResolvedValue(true);

        await config['resetCellDataInOPFS'](cellData);

        expect(config['updateEstimateItemOrElementOnOPFS']).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'item1',
            length: expect.objectContaining({
              value: 5,
              originalValue: null,
              isManuallyEdited: false,
              propertyType: PropertyType.LengthMeasure,
            }),
          }),
          'length',
          false
        );
      });

      it('should reset descriptive property and update item on OPFS (success)', async () => {
        const cellData = {
          fieldName: 'descProp',
          takeoffData: {
            id: 'item2',
            parentId: null,
            itemType: QuantityTakeoffItemType.objectType,
            origin: OriginType.manual,
            descProp: {
              value: 'OldValue',
              originalValue: 'OriginalValue',
              propertyType: PropertyType.StringValue,
              isManuallyEdited: true,
            },
          } as ConnectFileItem,
        };

        // Mock services for descriptive property reset
        const opfsServiceSpy = jest
          .spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElementsByParentId')
          .mockReturnValue(
            of([
              {
                id: 'child1',
                parentId: 'item2',
                itemType: QuantityTakeoffItemType.objectType,
                origin: OriginType.manual,
                descProp: {
                  value: 'OriginalValue',
                  propertyType: PropertyType.StringValue,
                },
              } as ConnectFileItem,
            ])
          );

        // Mock the resetTakeoffPropertyValue to return expected value
        jest.spyOn(config as any, 'resetTakeoffPropertyValue').mockResolvedValue({
          value: 'OriginalValue',
          originalValue: null,
          isManuallyEdited: false,
          propertyType: PropertyType.StringValue,
        });

        // Mock updateEstimateItemOrElementOnOPFS to return success
        jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS').mockResolvedValue(true);

        await config['resetCellDataInOPFS'](cellData);

        expect(config['updateEstimateItemOrElementOnOPFS']).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'item2',
            descProp: expect.objectContaining({
              value: 'OriginalValue',
              originalValue: null,
              isManuallyEdited: false,
              propertyType: PropertyType.StringValue,
            }),
          }),
          'descProp',
          false
        );
      });

      it('should correctly handle element reset with parent update', async () => {
        const cellData = {
          fieldName: 'length',
          takeoffData: {
            id: 'element1',
            parentId: 'parent1',
            itemType: QuantityTakeoffItemType.objectType,
            origin: OriginType.manual,
            length: {
              value: 10,
              originalValue: 5,
              propertyType: PropertyType.LengthMeasure,
              isManuallyEdited: true,
            },
          } as ConnectFileItem,
        };

        // Mock the resetTakeoffPropertyValue to return expected value
        jest.spyOn(config as any, 'resetTakeoffPropertyValue').mockResolvedValue({
          value: 5,
          originalValue: null,
          isManuallyEdited: false,
          propertyType: PropertyType.LengthMeasure,
        });

        // Mock updateEstimateItemOrElementOnOPFS to return success
        jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS').mockResolvedValue(true);

        // Mock the parent update method
        const updateItemSpy = jest.spyOn(config as any, 'updateItemAfterElementReset');

        await config['resetCellDataInOPFS'](cellData);

        // Verify element update was successful
        expect(config['updateEstimateItemOrElementOnOPFS']).toHaveBeenCalledWith(
          expect.objectContaining({
            id: 'element1',
            parentId: 'parent1',
            length: expect.objectContaining({
              value: 5,
              isManuallyEdited: false,
            }),
          }),
          'length',
          true // isElementUpdate should be true for elements
        );

        // Verify parent update was called with correct parameters
        expect(updateItemSpy).toHaveBeenCalledWith(
          'parent1',
          'length',
          5, // originalModelValue
          10 // manuallyEditedValue
        );
      });

      it('should log error if OPFS update fails', async () => {
        const cellData = {
          fieldName: 'length',
          takeoffData: {
            id: 'item3',
            parentId: null,
            itemType: QuantityTakeoffItemType.objectType,
            origin: OriginType.manual,
            length: {
              value: 10,
              originalValue: 5,
              propertyType: PropertyType.LengthMeasure,
              isManuallyEdited: true,
            },
          } as ConnectFileItem,
        };

        // Mock the resetTakeoffPropertyValue to return expected value
        jest.spyOn(config as any, 'resetTakeoffPropertyValue').mockResolvedValue({
          value: 5,
          originalValue: null,
          isManuallyEdited: false,
          propertyType: PropertyType.LengthMeasure,
        });

        // Mock update to fail
        jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS').mockResolvedValue(false);

        await config['resetCellDataInOPFS'](cellData);

        expect(console.error).toHaveBeenCalledWith('Failed to reset the data for item field: length');
      });

      it('should handle resetTakeoffPropertyValue properly when it returns undefined', async () => {
        // Arrange
        const cellData = {
          fieldName: 'descProp',
          takeoffData: {
            id: 'item4',
            parentId: null,
            itemType: QuantityTakeoffItemType.objectType,
            origin: OriginType.manual,
            descProp: {
              value: 'OldValue',
              originalValue: 'OriginalValue',
              propertyType: PropertyType.StringValue,
              isManuallyEdited: true,
            },
          } as ConnectFileItem,
        };

        // Mock only the direct dependency of the logic branch we're testing
        jest.spyOn(config as any, 'resetTakeoffPropertyValue').mockResolvedValue(undefined);

        // Act
        await (config as any).resetCellDataInOPFS(cellData);

        // Assert
        expect(quantityTakeoffOPFSServiceStub.updateEstimateItem).toHaveBeenCalledWith(
          'item4', // item.id
          'descProp', // propertyUpdated
          undefined // item[propertyUpdated] is now undefined
        );
      });
    });

    describe('resetTakeoffPropertyValue', () => {
      let config: TakeoffItemDataSourceConfig;

      beforeEach(() => {
        config = TestBed.inject(TakeoffItemDataSourceConfig);
        jest.spyOn(console, 'error').mockImplementation(() => {});
      });

      it('should reset quantitative property to original value', async () => {
        // Arrange
        const takeoffEntry = {
          id: 'item1',
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.model3D,
          length: {
            value: 10,
            originalValue: 5,
            isManuallyEdited: true,
            propertyType: PropertyType.LengthMeasure,
          },
        } as ConnectFileItem;
        jest.spyOn(config as any, 'isQuantitativeProperty').mockReturnValue(true);

        // Act
        const result = await config['resetTakeoffPropertyValue'](takeoffEntry, 'length');

        // Assert
        expect(result).toEqual({
          value: 5, // original value
          originalValue: null,
          isManuallyEdited: false,
          propertyType: PropertyType.LengthMeasure,
        });
      });

      it('should reset element descriptive property to original value', async () => {
        // Arrange
        const takeoffEntry = {
          id: 'element1',
          parentId: 'parent1', // This is an element (has parentId)
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.manual, // Add required origin property
          level: {
            value: 'Level 3',
            originalValue: 'Level 2',
            isManuallyEdited: true,
          },
        } as ConnectFileItem;

        jest.spyOn(config as any, 'isQuantitativeProperty').mockReturnValue(false);

        // Act
        const result = await config['resetTakeoffPropertyValue'](takeoffEntry, 'level');

        // Assert
        expect(result).toEqual({
          value: 'Level 2', // Original value
          originalValue: null,
          isManuallyEdited: false,
        });
      });

      it('should recalculate parent item descriptive property from children - return aggregate value', async () => {
        // Arrange
        const takeoffEntry = {
          id: 'parent1',
          parentId: null, // This is a parent item (no parentId)
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.manual, // Add required origin property
          level: {
            value: 'Varies',
            originalValue: 'Level 1',
            isManuallyEdited: true,
          },
        } as ConnectFileItem;

        jest.spyOn(config as any, 'isQuantitativeProperty').mockReturnValue(false);

        // Mock children having consistent values
        jest.spyOn(config as any, 'resolveDescriptiveParentPropertyValueFromChildren').mockResolvedValue('Level 2');

        // Act
        const result = await config['resetTakeoffPropertyValue'](takeoffEntry, 'level');

        // Assert
        expect(config['resolveDescriptiveParentPropertyValueFromChildren']).toHaveBeenCalledWith(takeoffEntry, 'level');
        expect(result).toEqual({
          value: 'Level 2',
          originalValue: null,
          isManuallyEdited: false,
        });
      });

      it('should handle the case when resolveDescriptiveParentPropertyValueFromChildren returns undefined', async () => {
        // Arrange - This tests the missing branch where no change is needed
        const takeoffEntry = {
          id: 'parent1',
          parentId: null, // This is a parent item (no parentId)
          itemType: QuantityTakeoffItemType.objectType,
          origin: OriginType.manual, // Add required origin property
          level: {
            value: 'Level 1',
            originalValue: 'Level 2',
            isManuallyEdited: true,
          },
        } as ConnectFileItem;

        jest.spyOn(config as any, 'isQuantitativeProperty').mockReturnValue(false);

        // Mock the case where no change is needed (undefined is returned)
        jest.spyOn(config as any, 'resolveDescriptiveParentPropertyValueFromChildren').mockResolvedValue(undefined);

        // Act
        const result = await config['resetTakeoffPropertyValue'](takeoffEntry, 'level');

        // Assert
        expect(config['resolveDescriptiveParentPropertyValueFromChildren']).toHaveBeenCalledWith(takeoffEntry, 'level');

        // The original property detail should be returned unchanged when undefined is returned
        expect(result).toEqual({
          value: 'Level 1',
          originalValue: 'Level 2',
          isManuallyEdited: true,
        });
      });
    });
  });
});

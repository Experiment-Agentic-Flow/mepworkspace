import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { TakeoffItemDataSourceConfig } from './takeoff-item-data-source-config';
import {
  OriginType,
  OriginTypeTranslated,
  QuantityTakeoffItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { EMPTY, of, Subject, throwError } from 'rxjs';
import { MockService } from 'ng-mocks';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import {
  QuantityTakeoffService,
  QuantityTakeoffOPFSService,
  ConnectFileItem,
  loadTakeoffManager,
  takeoffManagerLoadedSuccess,
  QuantityTakeoffManagerFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { invisibleUnicodeText } from '../../../constants/constants';
import { ActivePropertiesInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { Store } from '@ngrx/store';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';

describe('TakeoffItemDataSourceConfig', () => {
  let stateServiceStub = MockService(StateService, {
    userId$: of('1'),
  });

  const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
    getItemTypes: () => <any>{},
    updateTakeoffItem: jest.fn(() => of(true)),
  });

  const quantityTakeoffOPFSServiceStub = MockService(QuantityTakeoffOPFSService, {
    loadEstimateItems: jest.fn(),
    loadEstimateElements: jest.fn(),
    updateEstimateItem: jest.fn(),
    updateEstimateElement: jest.fn(),
  });

  const quantityTakeoffManagerFacadeStub = MockService(QuantityTakeoffManagerFacade, {
    deleteQuantityTakeoffItem: jest.fn(),
  });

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
      ],
    });
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('setActiveProperties', () => {
    it('should set active3DPropertiesList to the provided value', () => {
      // Arrange
      const service = TestBed.inject(TakeoffItemDataSourceConfig);
      const mockPropertyInfos = {
        activeProperties: [
          {
            propertyName: 'Width',
            pSetName: 'Dimensions',
            propertyType: PropertyType.Number,
          },
        ],
      };

      service.setActiveProperties(mockPropertyInfos as any);

      expect((service as any).active3DPropertiesList).toEqual(mockPropertyInfos);
    });

    it('should pass empty array if no activeProperties are provided', () => {
      // Arrange
      const service = TestBed.inject(TakeoffItemDataSourceConfig);
      service.setActiveProperties(undefined);

      expect((service as any).active3DPropertiesList).toEqual([]);
    });
  });

  describe('getActive3DPropertiesList', () => {
    it('should return the active3DPropertiesList if set', () => {
      const config = TestBed.inject(TakeoffItemDataSourceConfig);
      const mockList: ActivePropertiesInfo[] = [
        {
          jobModelId: '1',
          activeProperties: [{ id: 'a', propertyName: 'p', pSetName: 's', propertyType: PropertyType.Number }],
        },
      ];
      config.setActiveProperties(mockList);
      expect(config.getActive3DPropertiesList()).toBe(mockList);
    });

    it('should return an empty array if active3DPropertiesList is not set', () => {
      const config = TestBed.inject(TakeoffItemDataSourceConfig);

      config.setActiveProperties(undefined);

      expect(config.getActive3DPropertiesList()).toEqual([]);
    });
  });

  describe('getDataSourceConfiguration', () => {
    let config: TakeoffItemDataSourceConfig;
    let store: Store;
    let opfsService: QuantityTakeoffOPFSService;

    beforeEach(() => {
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
      const result = config.getDataSourceConfiguration(undefined);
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
      const dataSource = config.getDataSourceConfiguration('estimate-123');
      const result = await dataSource.load();
      expect(opfsService.loadEstimateItems).toHaveBeenCalledWith(undefined);
      expect(opfsService.loadEstimateElements).not.toHaveBeenCalled();
      expect(result).toEqual(mockItems);
    });

    it('should use loadEstimateElements when parentId is provided', async () => {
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
      (opfsService.loadEstimateElements as jest.Mock).mockReturnValue(of(mockElements));
      const dataSource = config.getDataSourceConfiguration('estimate-123', 'parent-456');
      const result = await dataSource.load();
      expect(opfsService.loadEstimateElements).toHaveBeenCalledWith('parent-456', undefined);
      expect(opfsService.loadEstimateItems).not.toHaveBeenCalled();
      expect(result).toEqual(mockElements);
    });

    it('should handle errors and return empty data', async () => {
      const error = new Error('API error');
      (opfsService.loadEstimateItems as jest.Mock).mockReturnValue(throwError(() => error));
      const dataSource = config.getDataSourceConfiguration('estimate-123');
      const result = await dataSource.load();
      expect(console.error).toHaveBeenCalledWith(
        'Failed to load takeoff items for estimate estimate-123:',
        expect.any(Error)
      );
      expect(result).toEqual([]);
    });

    it('should configure onChanged event handler to dispatch takeoffManagerLoadedSuccess', () => {
      const dataSource = config.getDataSourceConfiguration('estimate-123');
      if ((dataSource as any)._options?.onChanged) {
        (dataSource as any)._options.onChanged();
        expect(store.dispatch).toHaveBeenCalledWith(takeoffManagerLoadedSuccess());
      }
    });

    // Field projection tests integrated into the getDataSourceConfiguration describe block
    it('should update and retrieve fieldsToProject', () => {
      const fields: (keyof ConnectFileItem)[] = ['id', 'itemType', 'origin'];

      // Initially should return undefined if no fields set
      expect(config.getFieldsToProject()).toBeUndefined();

      // After updating, should return the fields
      config.updateFieldsToProject(fields);
      expect(config.getFieldsToProject()).toEqual(fields);

      // Empty array should be converted to undefined
      config.updateFieldsToProject([]);
      expect(config.getFieldsToProject()).toBeUndefined();
    });

    it('should pass fieldsToProject to loadEstimateItems when available', async () => {
      const fields: (keyof ConnectFileItem)[] = ['id', 'itemType', 'origin'];
      config.updateFieldsToProject(fields);

      (opfsService.loadEstimateItems as jest.Mock).mockReturnValue(of([]));
      const dataSource = config.getDataSourceConfiguration('estimate-123');
      await dataSource.load();

      expect(opfsService.loadEstimateItems).toHaveBeenCalledWith(fields);
    });

    it('should pass fieldsToProject to loadEstimateElements when available', async () => {
      const fields: (keyof ConnectFileItem)[] = ['id', 'itemType', 'parentId'];
      config.updateFieldsToProject(fields);

      (opfsService.loadEstimateElements as jest.Mock).mockReturnValue(of([]));
      const dataSource = config.getDataSourceConfiguration('estimate-123', 'parent-456');
      await dataSource.load();

      expect(opfsService.loadEstimateElements).toHaveBeenCalledWith('parent-456', fields);
    });
  });

  describe('getDataSourceConfiguration update', () => {
    const selectedEstimateId = 'est-1';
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
      const ds = config.getDataSourceConfiguration(selectedEstimateId, parentId) as any;
      const result = await ds.store().update(key, values);
      expect((config as any).applyItemUpdate).toHaveBeenCalledWith(parentId, key, values);
      expect(result).toBe(true);
    });

    it('should call applyItemUpdate with parent id undefined if parent id is not provided and return true for successful update', async () => {
      const value = {
        productName: { value: 'new' },
      };
      jest.spyOn(config as any, 'applyItemUpdate').mockReturnValue(Promise.resolve(true));
      const ds = config.getDataSourceConfiguration(selectedEstimateId) as any;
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
      const ds = config.getDataSourceConfiguration(selectedEstimateId) as any;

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
        selectedEstimateId,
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
    const selectedEstimateId = 'est-1';
    const parentId = 'parent-1';
    const key = 'item-1';
    let loadedItems: ConnectFileItem[];
    let loadedElements: ConnectFileItem[];

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);

      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElement').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateItem').mockResolvedValue(true);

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
      ];

      config[`getItemFromOPFS`] = async (key: string) => {
        return loadedItems.find((item) => item.id === key);
      };
      config[`getElementFromOPFS`] = async (key: string) => {
        return loadedElements.find((item) => item.id === key);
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
      // Setup child elements using the map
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
    });
  });

  describe('getPropertyTypeForItemProperty', () => {
    let config: TakeoffItemDataSourceConfig;
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      (config as any).active3DPropertiesList = [
        {
          jobModelId: 'model-1',
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dims', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Area', pSetName: 'Dims', propertyType: PropertyType.AreaMeasure },
            { propertyName: 'Volume', pSetName: 'Dims', propertyType: PropertyType.VolumeMeasure },
          ],
        },
      ];
    });

    it('should return correct propertyType for propertyName,pSetName format', () => {
      const item = {
        jobModelId: 'model-1',
        id: 'parent-1',
        itemType: 'TypeA',
        origin: 'Manual',
      } as ConnectFileItem;
      expect((config as any).getPropertyTypeForItemProperty(item, 'Area,Dims')).toBe(PropertyType.AreaMeasure);
      expect((config as any).getPropertyTypeForItemProperty(item, 'Length,Dims')).toBe(PropertyType.LengthMeasure);
    });

    it('should return undefined if no matching jobModelId', () => {
      const item = {
        jobModelId: 'model-2',
        id: 'parent-2',
        itemType: 'TypeA',
        origin: 'Manual',
      } as ConnectFileItem;
      expect((config as any).getPropertyTypeForItemProperty(item, 'Length')).toBeUndefined();
    });
  });

  describe('updateParentItemOnElementUpdate', () => {
    let config: TakeoffItemDataSourceConfig;
    const selectedEstimateId = 'est-1';
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemDataSourceConfig);
      (config as any).active3DPropertiesList = [
        {
          jobModelId: 'model-1',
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
      config['updateParentItemOnElementUpdate'](parentItem, 'Length,Dims', 10, 0);
      expect(parentItem['Length,Dims'].value).toBe(10);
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
        'Length,Dims': { value: 5, isManuallyEdited: false, propertyType: PropertyType.LengthMeasure },
      } as ConnectFileItem;
      config['updateParentItemOnElementUpdate'](parentItem, 'Length,Dims', 10, 5);
      expect(parentItem['Length,Dims'].originalValue).toBe(5);
      expect(parentItem['Length,Dims'].value).toBe(10);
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
        'Length,Dims': { value: 5, isManuallyEdited: true, originalValue: 2, propertyType: PropertyType.LengthMeasure },
      } as ConnectFileItem;
      config['updateParentItemOnElementUpdate'](parentItem, 'Length,Dims', 10, 5);
      expect(parentItem['Length,Dims'].originalValue).toBe(2 + (10 - 5));
      expect(parentItem['Length,Dims'].value).toBe(5); // value unchanged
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
    const selectedEstimateId = 'est-1';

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
      const opfsServiceSpy = jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElements').mockReturnValue(of([]));
      await config['updateDescriptiveProperty'](parentItem, 'CustomProp');

      expect(parentItem.CustomProp.value).toBe('Initial');
      expect(parentItem.CustomProp.originalValue).toBe(null);
      expect(opfsServiceSpy).toHaveBeenCalledWith(parentItem.id, config.getFieldsToProject());
    });

    it('should set parent value to single child value if only one child', async () => {
      const parentItem = {
        id: 'parent-one-child',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: '', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      const opfsServiceSpy = jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElements').mockReturnValue(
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

      await config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(parentItem.CustomProp.value).toBe('X');
      expect(parentItem.CustomProp.originalValue).toBe('');
      expect(opfsServiceSpy).toHaveBeenCalledWith(parentItem.id, config.getFieldsToProject());
    });

    it('should set parent value to child value if all children have same value', async () => {
      const parentItem = {
        id: 'parent-all-same',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: '', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      const opfsServiceSpy = jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElements').mockReturnValue(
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
      await config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(opfsServiceSpy).toHaveBeenCalledWith(parentItem.id, config.getFieldsToProject());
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
      const opfsServiceSpy = jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElements').mockReturnValue(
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
      await config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(opfsServiceSpy).toHaveBeenCalledWith(parentItem.id, config.getFieldsToProject());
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
      const opfsServiceSpy = jest.spyOn(quantityTakeoffOPFSServiceStub, 'loadEstimateElements').mockReturnValue(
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
      await config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(opfsServiceSpy).toHaveBeenCalledWith(parentItem.id, config.getFieldsToProject());
      expect(parentItem.CustomProp.value).toBe(config.varies);
      expect(parentItem.CustomProp.originalValue).toBe('');
    });
  });

  describe('TakeoffItemDataSourceConfig.applySorting', () => {
    let config: TakeoffItemDataSourceConfig;

    beforeEach(() => {
      // Provide minimal dependencies for instantiation
      config = Object.create(TakeoffItemDataSourceConfig.prototype);
      // Mock getNestedValue for isolation if needed, or use the real one
      config['getNestedValue'] = (obj: any, selector: string) => {
        return selector.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);
      };
    });
    it.each([
      {
        name: 'should sort items with mixed types and undefined/null values (asc)',
        items: [{ a: 5 }, { a: 1 }, { a: 6 }, { a: 3 }],
        sortOptions: [{ selector: 'a', desc: false }],
        expected: [{ a: 1 }, { a: 3 }, { a: 5 }, { a: 6 }],
      },
      {
        name: 'should sort items with mixed types and undefined/null values (desc)',
        items: [{ a: 5 }, { a: 1 }, { a: 6 }, { a: 3 }],
        sortOptions: [{ selector: 'a', desc: true }],
        expected: [{ a: 6 }, { a: 5 }, { a: 3 }, { a: 1 }],
      },
      {
        name: 'should return items as-is if sortOptions is empty',
        items: [{ a: 2 }, { a: 1 }],
        sortOptions: [],
        expected: [{ a: 2 }, { a: 1 }],
      },
      {
        name: 'should sort by a single field ascending',
        items: [{ a: 2 }, { a: 1 }, { a: 3 }],
        sortOptions: [{ selector: 'a', desc: false }],
        expected: [{ a: 1 }, { a: 2 }, { a: 3 }],
      },
      {
        name: 'should sort by a single field descending',
        items: [{ a: 2 }, { a: 1 }, { a: 3 }],
        sortOptions: [{ selector: 'a', desc: true }],
        expected: [{ a: 3 }, { a: 2 }, { a: 1 }],
      },
      {
        name: 'should sort by multiple fields',
        items: [
          { a: 1, b: 2 },
          { a: 1, b: 1 },
          { a: 2, b: 1 },
          { a: 2, b: 2 },
        ],
        sortOptions: [
          { selector: 'a', desc: false },
          { selector: 'b', desc: true },
        ],
        expected: [
          { a: 1, b: 2 },
          { a: 1, b: 1 },
          { a: 2, b: 2 },
          { a: 2, b: 1 },
        ],
      },
      {
        name: 'should put undefined at the beginning for ascending sort',
        items: [{ a: 2 }, { a: undefined }, { a: 1 }],
        sortOptions: [{ selector: 'a', desc: false }],
        expected: [{ a: undefined }, { a: 1 }, { a: 2 }],
      },
      {
        name: 'should put undefined at the end for descending sort',
        items: [{ a: 2 }, { a: undefined }, { a: 1 }],
        sortOptions: [{ selector: 'a', desc: true }],
        expected: [{ a: 2 }, { a: 1 }, { a: undefined }],
      },
      {
        name: 'should sort using nested properties',
        items: [{ a: { b: 2 } }, { a: { b: 1 } }, { a: { b: 3 } }],
        sortOptions: [{ selector: 'a.b', desc: false }],
        expected: [{ a: { b: 1 } }, { a: { b: 2 } }, { a: { b: 3 } }],
      },
      {
        name: 'should treat both undefined as equal',
        items: [{ a: undefined }, { a: undefined }],
        sortOptions: [{ selector: 'a', desc: false }],
        expected: [{ a: undefined }, { a: undefined }],
      },
    ])('$name', ({ items, sortOptions, expected }) => {
      expect(config['applySorting'](items, sortOptions)).toEqual(expected);
    });
  });

  describe('TakeoffItemDataSourceConfig.applyFiltering', () => {
    let config: TakeoffItemDataSourceConfig;

    beforeEach(() => {
      config = Object.create(TakeoffItemDataSourceConfig.prototype);
      config['getNestedValue'] = (obj: any, selector: string) => {
        return selector.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);
      };
    });
    it.each([
      {
        name: 'should return all items if filter is falsy',
        items: [{ a: 1 }, { a: 2 }],
        filter: null,
        expected: [{ a: 1 }, { a: 2 }],
      },
      {
        name: 'should return all items if filter is undefined',
        items: [{ a: 1 }, { a: 2 }],
        filter: undefined,
        expected: [{ a: 1 }, { a: 2 }],
      },
      {
        name: 'should filter items with simple "=" operator',
        items: [{ a: 1 }, { a: 2 }, { a: 1 }],
        filter: ['a', '=', 1],
        expected: [{ a: 1 }, { a: 1 }],
      },
      {
        name: 'should filter items with simple "<>" operator',
        items: [{ a: 1 }, { a: 2 }, { a: 1 }],
        filter: ['a', '<>', 1],
        expected: [{ a: 2 }],
      },
      {
        name: 'should filter items with ">" operator',
        items: [{ a: 1 }, { a: 3 }, { a: 2 }],
        filter: ['a', '>', 1],
        expected: [{ a: 3 }, { a: 2 }],
      },
      {
        name: 'should filter items with ">=" operator',
        items: [{ a: 1 }, { a: 3 }, { a: 2 }],
        filter: ['a', '>=', 2],
        expected: [{ a: 3 }, { a: 2 }],
      },
      {
        name: 'should filter items with "<" operator',
        items: [{ a: 1 }, { a: 3 }, { a: 2 }],
        filter: ['a', '<', 3],
        expected: [{ a: 1 }, { a: 2 }],
      },
      {
        name: 'should filter items with "<=" operator',
        items: [{ a: 1 }, { a: 3 }, { a: 2 }],
        filter: ['a', '<=', 2],
        expected: [{ a: 1 }, { a: 2 }],
      },
      {
        name: 'should filter items with "contains" operator',
        items: [{ a: 'foo' }, { a: 'bar' }, { a: 'foobar' }],
        filter: ['a', 'contains', 'foo'],
        expected: [{ a: 'foo' }, { a: 'foobar' }],
      },
      {
        name: 'should filter items with "notcontains" operator',
        items: [{ a: 'foo' }, { a: 'bar' }, { a: 'foobar' }],
        filter: ['a', 'notcontains', 'foo'],
        expected: [{ a: 'bar' }],
      },
      {
        name: 'should filter items with "startswith" operator',
        items: [{ a: 'foo' }, { a: 'bar' }, { a: 'foobar' }],
        filter: ['a', 'startswith', 'foo'],
        expected: [{ a: 'foo' }, { a: 'foobar' }],
      },
      {
        name: 'should filter items with "endswith" operator',
        items: [{ a: 'foo' }, { a: 'bar' }, { a: 'foobar' }],
        filter: ['a', 'endswith', 'bar'],
        expected: [{ a: 'bar' }, { a: 'foobar' }],
      },
      {
        name: 'should filter items with nested property',
        items: [{ a: { b: 1 } }, { a: { b: 2 } }],
        filter: ['a.b', '=', 2],
        expected: [{ a: { b: 2 } }],
      },
      {
        name: 'should filter items with compound AND filter',
        items: [
          { a: 1, b: 2 },
          { a: 1, b: 3 },
          { a: 2, b: 2 },
        ],
        filter: [['a', '=', 1], 'and', ['b', '=', 2]],
        expected: [{ a: 1, b: 2 }],
      },
      {
        name: 'should filter items with compound OR filter',
        items: [
          { a: 1, b: 2 },
          { a: 1, b: 3 },
          { a: 2, b: 2 },
        ],
        filter: [['a', '=', 1], 'or', ['b', '=', 3]],
        expected: [
          { a: 1, b: 2 },
          { a: 1, b: 3 },
        ],
      },
      {
        name: 'should return empty array if no items match',
        items: [{ a: 1 }, { a: 2 }],
        filter: ['a', '=', 3],
        expected: [],
      },
      {
        name: 'should return [] for empty filterExpr',
        items: [{ a: 1 }],
        filter: [],
        expected: [],
      },
      {
        name: 'should return [] when operator is unknown (default case in switch)',
        items: [{ a: 1 }, { a: 2 }],
        filter: ['a', 'foo', 1],
        expected: [],
      },
      {
        name: 'should filter items with "contains" operator and empty string',
        items: [{ a: 'foo' }, { a: '' }, { a: 'bar' }],
        filter: ['a', 'contains', null],
        expected: [{ a: 'foo' }, { a: '' }, { a: 'bar' }],
      },
      {
        name: 'should filter items with "notcontains" operator and empty string',
        items: [{ a: 'foo' }, { a: '' }, { a: 'bar' }],
        filter: ['a', 'notcontains', null],
        expected: [],
      },
      {
        name: 'should filter items with "startswith" operator and empty string',
        items: [{ a: 'foo' }, { a: '' }, { a: 'bar' }],
        filter: ['a', 'startswith', null],
        expected: [{ a: 'foo' }, { a: '' }, { a: 'bar' }],
      },
      {
        name: 'should filter items with "endswith" operator and empty string',
        items: [{ a: 'foo' }, { a: '' }, { a: 'bar' }],
        filter: ['a', 'endswith', null],
        expected: [{ a: 'foo' }, { a: '' }, { a: 'bar' }],
      },
    ])('$name', ({ items, filter, expected }) => {
      expect(config['applyFiltering'](items, filter)).toEqual(expected);
    });
  });

  describe('getNestedValue', () => {
    let config: TakeoffItemDataSourceConfig;
    beforeEach(() => {
      config = Object.create(TakeoffItemDataSourceConfig.prototype);
    });

    it('should return undefined when traversing a missing nested property', () => {
      const config = Object.create(TakeoffItemDataSourceConfig.prototype);
      const obj = { a: { b: { c: 42 } } };
      // 'a.b.x.y' will cause acc[key] to be undefined at 'x', then at 'y'
      expect(config['getNestedValue'](obj, 'a.b.x.y')).toBeUndefined();
    });

    it('should return the value for a valid selector', () => {
      const obj = { a: 1, b: { c: 2 } };
      expect(config['getNestedValue'](obj, 'a')).toBe(1);
      expect(config['getNestedValue'](obj, 'b.c')).toBe(2);
    });

    it('should return undefined for an empty selector', () => {
      const obj = { a: 1 };
      expect(config['getNestedValue'](obj, '')).toBeUndefined();
    });
  });

  describe('evaluateNumericComparison', () => {
    let config: TakeoffItemDataSourceConfig;

    beforeEach(() => {
      config = Object.create(TakeoffItemDataSourceConfig.prototype);
    });

    it('should return false for unknown/default operator', () => {
      // Direct call to the private method using bracket notation and type casting
      const result = (config as any)['evaluateNumericComparison'](5, 'invalidOperator', 10);
      expect(result).toBe(false);
    });

    it('should handle numeric comparison operators correctly', () => {
      // Test all the valid operators
      expect((config as any)['evaluateNumericComparison'](5, '=', 5)).toBe(true);
      expect((config as any)['evaluateNumericComparison'](5, '=', 10)).toBe(false);
      expect((config as any)['evaluateNumericComparison'](5, '<>', 10)).toBe(true);
      expect((config as any)['evaluateNumericComparison'](5, '<>', 5)).toBe(false);
      expect((config as any)['evaluateNumericComparison'](5, '>', 3)).toBe(true);
      expect((config as any)['evaluateNumericComparison'](5, '>=', 5)).toBe(true);
      expect((config as any)['evaluateNumericComparison'](5, '<', 10)).toBe(true);
      expect((config as any)['evaluateNumericComparison'](5, '<=', 5)).toBe(true);
    });
  });

  describe('evaluateStringComparison', () => {
    let config: TakeoffItemDataSourceConfig;

    beforeEach(() => {
      config = Object.create(TakeoffItemDataSourceConfig.prototype);
    });

    it('should return false when itemValue is null', () => {
      // Test the early return when itemValue is null
      const result = (config as any)['evaluateStringComparison'](null, 'contains', 'test');
      expect(result).toBe(false);
    });

    it('should handle null/empty value for string operators properly', () => {
      // For all operators except 'notcontains', it should return true when value is null/empty
      expect((config as any)['evaluateStringComparison']('test', 'contains', null)).toBe(true);
      expect((config as any)['evaluateStringComparison']('test', 'startswith', '')).toBe(true);
      expect((config as any)['evaluateStringComparison']('test', 'endswith', null)).toBe(true);

      // For 'notcontains', it should return false when value is null/empty
      expect((config as any)['evaluateStringComparison']('test', 'notcontains', null)).toBe(false);
    });

    it('should return false for unknown/default string operator', () => {
      // Test the default case in the string comparison switch
      const result = (config as any)['evaluateStringComparison']('test', 'unknownOperator', 'test');
      expect(result).toBe(false);
    });

    it('should handle valid string operators correctly', () => {
      // Test all the valid operators
      expect((config as any)['evaluateStringComparison']('foobar', 'contains', 'foo')).toBe(true);
      expect((config as any)['evaluateStringComparison']('foobar', 'notcontains', 'baz')).toBe(true);
      expect((config as any)['evaluateStringComparison']('foobar', 'startswith', 'foo')).toBe(true);
      expect((config as any)['evaluateStringComparison']('foobar', 'endswith', 'bar')).toBe(true);

      // Test case-insensitivity
      expect((config as any)['evaluateStringComparison']('FooBar', 'contains', 'foo')).toBe(true);
      expect((config as any)['evaluateStringComparison']('FooBar', 'endswith', 'BAR')).toBe(true);
    });
  });

  describe('applyFilteringAndSorting', () => {
    let config: TakeoffItemDataSourceConfig;

    beforeEach(() => {
      config = Object.create(TakeoffItemDataSourceConfig.prototype);

      // Mock the applyFiltering method
      config['applyFiltering'] = jest.fn((items, filter) => {
        // Simple mock implementation that returns the input items
        return items.filter((item) => item.shouldBeFiltered !== true);
      });

      // Mock the applySorting method
      config['applySorting'] = jest.fn((items, sortOptions) => {
        // Simple mock implementation that returns the input items
        return [...items].sort((a, b) => {
          // Just a basic sort implementation for testing
          if (a.value && b.value) {
            return a.value - b.value;
          }
          return 0;
        });
      });
    });

    it('should apply filtering when loadOptions.filter is present', () => {
      // Arrange
      const items = [
        { id: '1', value: 10 },
        { id: '2', value: 20, shouldBeFiltered: true },
        { id: '3', value: 30 },
      ];
      const loadOptions = {
        filter: ['value', '>', 15],
      };

      // Act
      const result = config['applyFilteringAndSorting'](items, loadOptions);

      // Assert
      expect(config['applyFiltering']).toHaveBeenCalledWith(items, loadOptions.filter);
      expect(result.length).toBe(2); // Should have 2 items after filtering
    });

    it('should not apply filtering when loadOptions.filter is not present', () => {
      // Arrange
      const items = [
        { id: '1', value: 10 },
        { id: '2', value: 20 },
        { id: '3', value: 30 },
      ];
      const loadOptions = {}; // No filter

      // Act
      const result = config['applyFilteringAndSorting'](items, loadOptions);

      // Assert
      expect(config['applyFiltering']).not.toHaveBeenCalled();
      expect(result).toBe(items); // Should return original items
    });

    it('should apply sorting when loadOptions.sort is an array with length > 0', () => {
      // Arrange
      const items = [
        { id: '3', value: 30 },
        { id: '1', value: 10 },
        { id: '2', value: 20 },
      ];
      const loadOptions = {
        sort: [{ selector: 'value', desc: false }],
      };

      // Act
      const result = config['applyFilteringAndSorting'](items, loadOptions);

      // Assert
      expect(config['applySorting']).toHaveBeenCalledWith(items, loadOptions.sort);
      expect(result[0].value).toBe(10); // Should be sorted by value ascending
      expect(result[1].value).toBe(20);
      expect(result[2].value).toBe(30);
    });

    it('should not apply sorting when loadOptions.sort is not an array', () => {
      // Arrange
      const items = [
        { id: '3', value: 30 },
        { id: '1', value: 10 },
        { id: '2', value: 20 },
      ];
      const loadOptions = {
        sort: 'value', // Not an array
      };

      // Act
      const result = config['applyFilteringAndSorting'](items, loadOptions);

      // Assert
      expect(config['applySorting']).not.toHaveBeenCalled();
      expect(result).toEqual(items); // Should return original items
    });

    it('should not apply sorting when loadOptions.sort is an empty array', () => {
      // Arrange
      const items = [
        { id: '3', value: 30 },
        { id: '1', value: 10 },
        { id: '2', value: 20 },
      ];
      const loadOptions = {
        sort: [], // Empty array
      };

      // Act
      const result = config['applyFilteringAndSorting'](items, loadOptions);

      // Assert
      expect(config['applySorting']).not.toHaveBeenCalled();
      expect(result).toEqual(items); // Should return original items
    });

    it('should apply both filtering and sorting when both options are present', () => {
      // Arrange
      const items = [
        { id: '3', value: 30 },
        { id: '1', value: 10 },
        { id: '2', value: 20, shouldBeFiltered: true },
        { id: '4', value: 40 },
      ];
      const loadOptions = {
        filter: ['value', '>', 15],
        sort: [{ selector: 'value', desc: true }],
      };

      // Act
      const result = config['applyFilteringAndSorting'](items, loadOptions);

      // Assert
      expect(config['applyFiltering']).toHaveBeenCalledWith(items, loadOptions.filter);
      expect(config['applySorting']).toHaveBeenCalled();
      expect(result.length).toBe(3); // After filtering
      expect(result[0].value).toBe(10); // Sorted
      expect(result[1].value).toBe(30);
      expect(result[2].value).toBe(40);
    });

    it('should handle undefined loadOptions', () => {
      // Arrange
      const items = [
        { id: '1', value: 10 },
        { id: '2', value: 20 },
      ];

      // Act
      const result = config['applyFilteringAndSorting'](items, undefined);

      // Assert
      expect(config['applyFiltering']).not.toHaveBeenCalled();
      expect(config['applySorting']).not.toHaveBeenCalled();
      expect(result).toBe(items); // Should return original items
    });

    it('should handle null loadOptions', () => {
      // Arrange
      const items = [
        { id: '1', value: 10 },
        { id: '2', value: 20 },
      ];

      // Act
      const result = config['applyFilteringAndSorting'](items, null);

      // Assert
      expect(config['applyFiltering']).not.toHaveBeenCalled();
      expect(config['applySorting']).not.toHaveBeenCalled();
      expect(result).toBe(items); // Should return original items
    });
  });
  describe('TakeoffItemDataSourceConfig - DataSource Delete Operations', () => {
    let config: TakeoffItemDataSourceConfig;
    let store: Store;
    let opfsService: QuantityTakeoffOPFSService;
    let quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade;

    const selectedEstimateId = 'est-1';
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

    describe('remove operation', () => {
      it('should successfully delete an item and dispatch success actions', async () => {
        // Setup mocks
        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(mockItem);
        jest.spyOn(config as any, 'deleteTakeoffItem').mockResolvedValue(true);

        // Get DataSource instance
        const ds = config.getDataSourceConfiguration(selectedEstimateId);

        // Verify onRemoving is called before deletion
        (ds as any).store().onRemoving();
        expect(store.dispatch).toHaveBeenCalledWith(loadTakeoffManager());

        // Perform deletion
        await (ds as any).store().remove(mockItem.id);

        // Verify onRemoved is called after successful deletion
        (ds as any).store().onRemoved();
        expect(store.dispatch).toHaveBeenCalledWith(takeoffManagerLoadedSuccess());

        // Verify facade was called to update state
        expect(quantityTakeoffManagerFacade.deleteQuantityTakeoffItem).toHaveBeenCalledWith({
          id: mockItem.id,
          estimateId: selectedEstimateId,
          parentId: undefined,
          isDeleted: true,
        });
      });

      it('should successfully delete an element and dispatch success actions', async () => {
        // Setup mocks
        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(undefined);
        jest.spyOn(config as any, 'getElementFromOPFS').mockResolvedValue(mockElement);
        jest.spyOn(config as any, 'deleteTakeoffElement').mockResolvedValue(true);

        const ds = config.getDataSourceConfiguration(selectedEstimateId);

        // Verify onRemoving is called
        (ds as any).store().onRemoving();
        expect(store.dispatch).toHaveBeenCalledWith(loadTakeoffManager());

        // Perform deletion
        await (ds as any).store().remove(mockElement.id);

        // Verify onRemoved is called
        (ds as any).store().onRemoved();
        expect(store.dispatch).toHaveBeenCalledWith(takeoffManagerLoadedSuccess());

        expect(quantityTakeoffManagerFacade.deleteQuantityTakeoffItem).toHaveBeenCalledWith({
          id: mockElement.id,
          estimateId: selectedEstimateId,
          parentId: mockElement.parentId,
          isDeleted: true,
        });
      });

      it('should handle case when item is not found', async () => {
        // Setup mocks to return undefined for both item and element lookup
        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(undefined);
        jest.spyOn(config as any, 'getElementFromOPFS').mockResolvedValue(undefined);

        const ds = config.getDataSourceConfiguration(selectedEstimateId);

        await (ds as any).store().remove('non-existent-id');

        expect(console.warn).toHaveBeenCalledWith('Item with key non-existent-id not found for deletion');
      });

      it('should handle deletion failure for item', async () => {
        // Setup mocks
        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(mockItem);
        jest.spyOn(config as any, 'deleteTakeoffItem').mockResolvedValue(false);

        const ds = config.getDataSourceConfiguration(selectedEstimateId);

        await (ds as any).store().remove(mockItem.id);

        expect(console.error).toHaveBeenCalledWith(`Failed to delete item/element with ID: ${mockItem.id}`);
      });

      it('should handle deletion failure for element', async () => {
        // Setup mocks
        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(undefined);
        jest.spyOn(config as any, 'getElementFromOPFS').mockResolvedValue(mockElement);
        jest.spyOn(config as any, 'deleteTakeoffElement').mockResolvedValue(false);

        const ds = config.getDataSourceConfiguration(selectedEstimateId);

        await (ds as any).store().remove(mockElement.id);

        expect(console.error).toHaveBeenCalledWith(`Failed to delete item/element with ID: ${mockElement.id}`);
      });

      it('should handle unexpected errors during deletion', async () => {
        // Setup mocks to throw error
        jest.spyOn(config as any, 'getItemFromOPFS').mockRejectedValue(new Error('Unexpected error'));

        const ds = config.getDataSourceConfiguration(selectedEstimateId);

        await expect((ds as any).store().remove('any-id')).rejects.toThrow('Unexpected error');

        expect(console.error).toHaveBeenCalledWith('Error during grid item deletion:', expect.any(Error));
      });
    });

    describe('deletion state management', () => {
      it('should dispatch correct actions in proper order during successful deletion', async () => {
        // Setup mocks for successful deletion
        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(mockItem);
        jest.spyOn(config as any, 'deleteTakeoffItem').mockResolvedValue(true);

        const ds = config.getDataSourceConfiguration(selectedEstimateId);

        // Clear previous calls to dispatch
        (store.dispatch as jest.Mock).mockClear();

        // Execute the full deletion flow
        (ds as any).store().onRemoving();
        await (ds as any).store().remove(mockItem.id);
        (ds as any).store().onRemoved();

        // Verify dispatch order
        expect(store.dispatch).toHaveBeenNthCalledWith(1, loadTakeoffManager());
        expect(store.dispatch).toHaveBeenNthCalledWith(2, takeoffManagerLoadedSuccess());
      });

      it('should still dispatch onRemoved action even if deletion fails', async () => {
        // Setup mocks for failed deletion
        jest.spyOn(config as any, 'getItemFromOPFS').mockResolvedValue(mockItem);
        jest.spyOn(config as any, 'deleteTakeoffItem').mockResolvedValue(false);

        const ds = config.getDataSourceConfiguration(selectedEstimateId);

        // Clear previous calls to dispatch
        (store.dispatch as jest.Mock).mockClear();

        // Execute the full deletion flow
        (ds as any).store().onRemoving();
        await (ds as any)
          .store()
          .remove(mockItem.id)
          .catch(() => {});
        (ds as any).store().onRemoved();

        // Verify both actions were still dispatched
        expect(store.dispatch).toHaveBeenCalledWith(loadTakeoffManager());
        expect(store.dispatch).toHaveBeenCalledWith(takeoffManagerLoadedSuccess());
      });
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { TakeoffItemGridConfig, ValidEditOperations } from './takeoff-item-grid-config';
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
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { invisibleUnicodeText } from '../../../constants/constants';
import { ActivePropertiesInfo, PropertyType } from '@hcworkspace/livecount/models/model';
import { Store } from '@ngrx/store';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';

describe('TakeoffItemGridConfig', () => {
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
        TakeoffItemGridConfig,
        TakeoffItemGridColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: QUANTITY_TAKEOFF_BASE_URI, useFactory: () => 'http://quantityTakeoff.service' },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: QuantityTakeoffOPFSService, useFactory: () => quantityTakeoffOPFSServiceStub },
        { provide: Store, useValue: storeMock },
      ],
    });
  });

  beforeEach(() => {
    const config = TestBed.inject(TakeoffItemGridConfig);
    config.initializeConfigurations({} as Estimate);
    jest.clearAllMocks();
  });

  describe('setActiveProperties', () => {
    it('should set active3DPropertiesList to the provided value', () => {
      // Arrange
      const service = TestBed.inject(TakeoffItemGridConfig);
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
      const service = TestBed.inject(TakeoffItemGridConfig);
      service.setActiveProperties(undefined);

      expect((service as any).active3DPropertiesList).toEqual([]);
    });

    it('should not call getPropertiesColumnConfigurations when activeProperties is undefined or empty', () => {
      const service = TestBed.inject(TakeoffItemGridConfig);
      service['active3DPropertiesList'] = [
        {
          jobModelId: '1',
          activeProperties: undefined,
        },
        {
          jobModelId: '1',
          activeProperties: [],
        },
      ];
      const getPropertiesColumnConfigurationsSpy = jest.spyOn(
        service['takeoffItemGridColumnDefinition'],
        'getPropertiesColumnConfigurations'
      );

      service.getAllApplicableColumns();

      expect(getPropertiesColumnConfigurationsSpy).not.toHaveBeenCalled();
    });
  });

  describe('getActive3DPropertiesList', () => {
    it('should return the active3DPropertiesList if set', () => {
      const config = TestBed.inject(TakeoffItemGridConfig);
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
      const config = TestBed.inject(TakeoffItemGridConfig);

      config.setActiveProperties(undefined);

      expect(config.getActive3DPropertiesList()).toEqual([]);
    });
  });

  it('should provide the columns to the grid', () => {
    const dataFields = ['itemDescription', 'itemType', 'origin', 'documentName', 'count'];
    const config = TestBed.inject(TakeoffItemGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].name).toEqual(dataField);
    });
  });

  it('should set grid state key with user id', () => {
    const stateServiceStub = TestBed.inject(StateService);
    stateServiceStub.userId$ = of('1');

    const config = TestBed.inject(TakeoffItemGridConfig);
    expect(config.options).toBeDefined();
    expect(config.options.stateStoring.storageKey).toEqual('takeoff-manager-grid-user-state-1');
  });

  it('should show the origin value in the alphabetical order', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = (text) => {
      if (text === 'quantityTakeoffFeature.origin.manual') {
        return <any>'Manual';
      }
      if (text === 'quantityTakeoffFeature.origin.model3D') {
        return <any>'3D Model';
      }
    };
    const gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
    const originColumn = gridConfigFactory.options.columns.find((column) => column.name === 'origin');
    const dataSource = originColumn.lookup.dataSource as (options: { data?: any; key?: any }) => {
      data: { origin: 'Manual' };
    };
    const source = dataSource ? dataSource({ data: ['Origin', '=', 'Manual'] }) : [];

    const result = gridConfigFactory.getOriginValues();
    expect(result).toEqual(origin);
  });
  it('should show the origin value null', () => {
    const transloco = TestBed.inject(TranslocoService);
    transloco.translate = (text) => {
      if (text === 'quantityTakeoffFeature.origin.manual') {
        return <any>'Manual';
      }
      if (text === 'quantityTakeoffFeature.origin.model3D') {
        return <any>'3D Model';
      }
    };
    const gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
    const originColumn = gridConfigFactory.options.columns.find((column) => column.name === 'origin');
    const dataSource = originColumn.lookup.dataSource as (options: { data?: any; key?: any }) => {
      data: { origin: 'Manual' };
    };
    const source = dataSource ? dataSource({}) : [];

    const result = gridConfigFactory.getOriginValues();
    expect(result).toEqual(origin);
  });

  describe('getCustomCellDisplayValue', () => {
    let gridConfigFactory: TakeoffItemGridConfig;

    beforeEach(() => {
      gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
    });

    it('should return the translated value for the item type', () => {
      let cellData = {
        column: {
          dataField: 'itemType',
          name: 'itemType',
        },
        value: 'window',
      };
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Window';
      };

      const result = gridConfigFactory.getCustomCellDisplayValue(cellData);

      expect(result).toEqual('Window');
    });

    it('should not throw error, instead should return empty string, if the value for the item type n is undefined or numeric', () => {
      let cellData = {
        column: {
          dataField: 'itemType',
          name: 'itemType',
        },
        value: 1,
      };

      const result = gridConfigFactory.getCustomCellDisplayValue(cellData);
      expect(result).toEqual('');
    });

    it('should return the document name', () => {
      let cellData = {
        column: {
          dataField: 'jobModelId',
          name: 'itemType',
        },
        data: {
          jobModelId: '1-1',
        },
      };

      stateServiceStub.getAllDocumentNames = () => {
        return [{ id: '1-1', name: 'Document 1' }];
      };
      const result = gridConfigFactory.getCustomCellDisplayValue(cellData);
      expect(result).toEqual('Document 1');
    });

    it('should return the cell value if the column is not Item Type and Document Name', () => {
      let cellData = {
        column: {
          dataField: 'count',
          name: 'Count',
        },
        value: 1,
      };
      const result = gridConfigFactory.getCustomCellDisplayValue(cellData);
      expect(result).toEqual(1);
    });

    let cellDataOrigin = {
      column: {
        dataField: 'origin',
        name: 'origin',
      },
      value: '',
    };
    it('should return the translated value for the origin column value Manual', () => {
      const transloco = TestBed.inject(TranslocoService);
      cellDataOrigin.value = 'Manual';
      transloco.translate = <T>() => {
        return <any>'Manual';
      };

      const result = gridConfigFactory.getCustomCellDisplayValue(cellDataOrigin);

      expect(result).toEqual('Manual');
    });

    it('should return the translated value for the origin column value 3D Model', () => {
      const transloco = TestBed.inject(TranslocoService);
      cellDataOrigin.value = '3D Model';
      transloco.translate = <T>() => {
        return <any>'3D Model';
      };
      const result = gridConfigFactory.getCustomCellDisplayValue(cellDataOrigin);

      expect(result).toEqual('3D Model');
    });

    it('should return the translated value for the origin column value Varies', () => {
      const transloco = TestBed.inject(TranslocoService);
      cellDataOrigin.value = 'Varies';
      transloco.translate = <T>() => {
        return <any>'Varies';
      };
      const result = gridConfigFactory.getCustomCellDisplayValue(cellDataOrigin);

      expect(result).toEqual('Varies');
    });

    describe('itemDescription cell value', () => {
      const translatedStringForUnassigned = 'This should be Unassigned, but does not matter in test';
      let config: TakeoffItemGridConfig;
      beforeEach(() => {
        config = TestBed.inject(TakeoffItemGridConfig);
        config[`itemDescriptionForUnassigned`] = translatedStringForUnassigned;
      });

      describe('When description contains invisible blank value', () => {
        const cases: { request: string; expected: string }[] = [
          { request: invisibleUnicodeText, expected: translatedStringForUnassigned },
          // The unicode representing blank will be at the start always, but this is just to indicate how we are handling it
          { request: `aBc${invisibleUnicodeText}DeF`, expected: `aBc${translatedStringForUnassigned}DeF` },
        ];

        cases.forEach(({ request, expected }) => {
          it('should return the translated UnassignedString', () => {
            const result = config.getCustomCellDisplayValue({
              column: { dataField: 'itemDescription' },
              value: request,
            });

            expect(result).toEqual(expected);
          });
        });
      });

      describe('When description does NOT contains invisible blank value', () => {
        const cases: { request: string; expected: string }[] = [
          { request: null, expected: undefined },
          { request: undefined, expected: undefined },
          { request: '', expected: '' },
          { request: 'abc', expected: 'abc' },
        ];

        cases.forEach(({ request, expected }) => {
          it(`should return ${expected} text for ${request}`, () => {
            const result = config.getCustomCellDisplayValue({
              column: { dataField: 'itemDescription' },
              value: request,
            });

            expect(result).toEqual(expected);
          });
        });
      });
    });

    it('should return the translated value for a 3D property column when value is "Varies"', () => {
      const config = TestBed.inject(TakeoffItemGridConfig);
      const transloco = TestBed.inject(TranslocoService);
      const spy = jest.spyOn(transloco, 'translate').mockReturnValue('TranslatedVaries');
      const cell = {
        column: { dataField: 'Length,Dimensions' },
        value: 'Varies',
      };
      const result = config.getCustomCellDisplayValue(cell);
      expect(spy).toHaveBeenCalledWith('quantityTakeoffFeature.varies');
      expect(result).toBe('TranslatedVaries');
    });

    it('should return the value as-is for a 3D property column when value is not "Varies"', () => {
      const config = TestBed.inject(TakeoffItemGridConfig);
      const cell = {
        column: { dataField: 'Length,Dimensions' },
        value: 123.45,
      };
      const result = config.getCustomCellDisplayValue(cell);
      expect(result).toBe(123.45);
    });
  });

  describe('loadCellLookupData', () => {
    it('should return item types if the cell column data field is item type', () => {
      let gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
      const takeoffItemGridColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      takeoffItemGridColumnDefinition['itemType'] = {
        dataField: 'itemType',
        caption: 'Item Type',
        name: 'itemType',
      };

      const cell = { column: { dataField: 'itemType' } };
      expect(gridConfigFactory.loadItemTypeCellLookupData(cell)).toEqual(gridConfigFactory.itemTypes);
    });
  });

  describe('getPropertiesColumnConfiguration ', () => {
    it('should get property colun configuration from cofiguration file ', () => {
      let gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
      const columnDefinitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const configSpy = jest.spyOn(columnDefinitions, 'getPropertiesColumnConfigurations');
      gridConfigFactory.getPropertiesColumnConfiguration('Family Name, other');
      expect(configSpy).toHaveBeenCalledWith('Family Name, other', '');
    });
  });

  describe('validateGridEditEvent', () => {
    [
      {
        event: {
          fullName: `columns.${ValidEditOperations.resizing}`,
          value: 20,
        },
        expected: true,
      },
      {
        event: {
          fullName: `columns.${ValidEditOperations.resizing}`,
          previousValue: 20,
          value: 20,
        },
        expected: false,
      },
      {
        event: {
          fullName: `columns.${ValidEditOperations.orderChange}`,
          value: 20,
        },
        expected: true,
      },
      {
        event: {
          fullName: `columns.${ValidEditOperations.orderChange}`,
          previousValue: 20,
          value: 20,
        },
        expected: false,
      },
      {
        event: {
          fullName: `columns.${ValidEditOperations.filtering}`,
          value: 20,
        },
        expected: true,
      },
      {
        event: {
          fullName: `columns.${ValidEditOperations.filtering}`,
          value: null,
          previousValue: null,
        },
        expected: false,
      },
      {
        event: {
          fullName: `columns.${ValidEditOperations.sorting}`,
          value: null,
          previousValue: 20,
        },
        expected: true,
      },
      {
        event: {
          fullName: `${ValidEditOperations.resizing}`,
          value: 20,
        },
        expected: true,
      },
      {
        event: {
          fullName: `${ValidEditOperations.resizing}`,
          previousValue: 20,
          value: 20,
        },
        expected: false,
      },
      {
        event: {
          fullName: `${ValidEditOperations.orderChange}`,
          value: 20,
        },
        expected: true,
      },
      {
        event: {
          fullName: `${ValidEditOperations.orderChange}`,
          previousValue: 20,
          value: 20,
        },
        expected: false,
      },
      {
        event: {
          fullName: `${ValidEditOperations.filtering}`,
          value: 20,
        },
        expected: true,
      },
      {
        event: {
          fullName: `${ValidEditOperations.filtering}`,
          value: null,
          previousValue: null,
        },
        expected: false,
      },
      {
        event: {
          fullName: `${ValidEditOperations.sorting}`,
          value: null,
          previousValue: 20,
        },
        expected: true,
      },
      {
        event: {
          fullName: `anythingElse`,
        },
        expected: false,
      },
    ].forEach((x) => {
      it(`should return ${x.expected} when the event fullname is ${x.event.fullName}`, () => {
        expect(TestBed.inject(TakeoffItemGridConfig).validateGridEditEvent(x.event)).toBe(x.expected);
      });
    });
  });

  describe('getAllApplicableColumns', () => {
    it('should return all applicable columns including 3D properties', () => {
      const service = TestBed.inject(TakeoffItemGridConfig);

      // Set up 3D properties
      const mockPropertyInfos = [
        {
          activeProperties: [
            {
              propertyName: 'Width',
              pSetName: 'Dimensions',
              propertyType: PropertyType.Number,
            },
          ],
        },
      ];
      service.setActiveProperties(mockPropertyInfos as any);

      // Mock the grid column definition methods
      const columnSpy = jest
        .spyOn(service as any, 'getPropertiesColumnConfiguration')
        .mockReturnValue({ name: 'Width,Dimensions' });

      const result = service.getAllApplicableColumns();

      // Should include the 5 default columns plus the 3D property column
      expect(result.length).toBe(6);
      expect(columnSpy).toHaveBeenCalledWith('Width,Dimensions');
      expect(result).toContainEqual({ name: 'Width,Dimensions' });
    });
  });

  describe('getDataSourceConfiguration', () => {
    let config: TakeoffItemGridConfig;
    let store: Store;
    let opfsService: QuantityTakeoffOPFSService;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      store = TestBed.inject(Store);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(console, 'warn').mockImplementation(() => {});
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should dispatch loadTakeoffManager action when called', () => {
      config.getDataSourceConfiguration('estimate-123');
      expect(store.dispatch).toHaveBeenCalledWith(loadTakeoffManager());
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
      expect(opfsService.loadEstimateItems).toHaveBeenCalledWith('estimate-123', undefined);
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
      expect(opfsService.loadEstimateElements).toHaveBeenCalledWith('estimate-123', 'parent-456', undefined);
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

      expect(opfsService.loadEstimateItems).toHaveBeenCalledWith('estimate-123', fields);
    });

    it('should pass fieldsToProject to loadEstimateElements when available', async () => {
      const fields: (keyof ConnectFileItem)[] = ['id', 'itemType', 'parentId'];
      config.updateFieldsToProject(fields);

      (opfsService.loadEstimateElements as jest.Mock).mockReturnValue(of([]));
      const dataSource = config.getDataSourceConfiguration('estimate-123', 'parent-456');
      await dataSource.load();

      expect(opfsService.loadEstimateElements).toHaveBeenCalledWith('estimate-123', 'parent-456', fields);
    });
  });

  describe('3D Property Column Unit Logic', () => {
    let config: TakeoffItemGridConfig;
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      config.selectedEstimateMeasurementSystem = MeasurementSystem.UsScale;
      (config as any).active3DPropertiesList = [
        {
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dims', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Area', pSetName: 'Dims', propertyType: PropertyType.AreaMeasure },
            { propertyName: 'Volume', pSetName: 'Dims', propertyType: PropertyType.VolumeMeasure },
            { propertyName: 'Unknown', pSetName: 'Dims', propertyType: 9999 },
          ],
        },
      ];
    });

    it('should return correct unit for Length (Imperial)', () => {
      expect(config.getUnitFor3DPropertyColumn('Length,Dims')).toBe(' (ft)');
    });
    it('should return correct unit for Area (Imperial)', () => {
      expect(config.getUnitFor3DPropertyColumn('Area,Dims')).toBe(' (ft²)');
    });
    it('should return correct unit for Volume (Imperial)', () => {
      expect(config.getUnitFor3DPropertyColumn('Volume,Dims')).toBe(' (ft³)');
    });
    it('should return empty string for unknown property type', () => {
      expect(config.getUnitFor3DPropertyColumn('Unknown,Dims')).toBe('');
    });
    it('should return empty string for missing property', () => {
      expect(config.getUnitFor3DPropertyColumn('NotAProperty,Dims')).toBe('');
    });
    it('should return correct unit for Length (Metric)', () => {
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;
      expect(config.getUnitFor3DPropertyColumn('Length,Dims')).toBe(' (m)');
    });
    it('should return correct unit for Area (Metric)', () => {
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;
      expect(config.getUnitFor3DPropertyColumn('Area,Dims')).toBe(' (m²)');
    });
    it('should return correct unit for Volume (Metric)', () => {
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;
      expect(config.getUnitFor3DPropertyColumn('Volume,Dims')).toBe(' (m³)');
    });
  });

  describe('getDataSourceConfiguration update', () => {
    const selectedEstimateId = 'est-1';
    const parentId = 'parent-1';
    const key = 'item-1';
    const values = { count: { value: 10 } };
    let config: TakeoffItemGridConfig;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('should call applyItemUpdate and return true for successful update', async () => {
      jest.spyOn(config as any, 'applyItemUpdate').mockReturnValue(Promise.resolve(true));
      const ds = config.getDataSourceConfiguration(selectedEstimateId, parentId) as any;
      const result = await ds.store().update(key, values);
      expect((config as any).applyItemUpdate).toHaveBeenCalledWith(selectedEstimateId, parentId, key, values);
      expect(result).toBe(true);
    });

    it('should call applyItemUpdate with parent id undefined if parent id is not provided and return true for successful update', async () => {
      const value = {
        productName: { value: 'new' },
      };
      jest.spyOn(config as any, 'applyItemUpdate').mockReturnValue(Promise.resolve(true));
      const ds = config.getDataSourceConfiguration(selectedEstimateId) as any;
      const result = await ds.store().update(key, value);
      expect((config as any).applyItemUpdate).toHaveBeenCalledWith(selectedEstimateId, undefined, key, value);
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
    let config: TakeoffItemGridConfig;
    let opfsService: QuantityTakeoffOPFSService;
    const selectedEstimateId = 'est-1';
    const parentId = 'parent-1';
    const key = 'item-1';

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);

      jest.spyOn(console, 'error').mockImplementation(() => {});
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElement').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateItem').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElementOnItemTypeChange').mockResolvedValue(true);

      config.loadedItems = [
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
      (config as any).loadedElementsMap.set(parentId, [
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
      ]);
      (config as any).loadedElementsMap.set(key, [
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
      ]);
    });

    it('should update primitive property and persist for item', async () => {
      const values = { 'Height,Product': { value: '10' } };
      jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS');
      const result = await (config as any).applyItemUpdate(selectedEstimateId, undefined, key, values);
      expect(config.loadedItems[0]['Height,Product']).toStrictEqual({
        annotationId: null,
        hasAnnotation: false,
        isManuallyEdited: true,
        originalValue: null,
        propertyType: undefined,
        quantityTakeoffId: null,
        unit: "",
        value: '10',
      });
      expect((config as any).updateEstimateItemOrElementOnOPFS).toHaveBeenCalledWith(
        selectedEstimateId,
        config.loadedItems[0],
        'Height,Product',
        undefined,
        undefined
      );
      expect(result).toBe(true);
    });

    it('should update PropertyDetail value and set isManuallyEdited for item', async () => {
      const values = { count: { value: 5 } };
      const result = await (config as any).applyItemUpdate(selectedEstimateId, undefined, key, values);
      expect(config.loadedItems[0].count.value).toBe(5);
      expect(config.loadedItems[0].count.isManuallyEdited).toBe(true);
      expect(result).toBe(true);
    });

    it('should update element and aggregate parent property', async () => {
      // Setup parent item
      config.loadedItems = [
        {
          id: parentId,
          count: { value: 10, isManuallyEdited: false },
        } as ConnectFileItem,
      ];
      // Setup child elements using the map
      (config as any).loadedElementsMap.set(parentId, [
        {
          id: key,
          count: { value: 1, isManuallyEdited: false },
          parentId,
        } as ConnectFileItem,
      ]);
      const values = { count: { value: 7 } };
      const result = await (config as any).applyItemUpdate(selectedEstimateId, parentId, key, values);
      expect((config as any).loadedElementsMap.get(parentId)[0].count.value).toBe(7);
      expect((config as any).loadedElementsMap.get(parentId)[0].count.isManuallyEdited).toBe(true);
      expect(config.loadedItems[0].count.value).toBe(10 + (7 - 1)); // prevValue = 1
      expect(result).toBe(true);
    });

    it('should update element and create property if it does not exist on parent level', async () => {
      // Setup parent item
      config.loadedItems = [
        {
          id: parentId,
          count: { value: 10, isManuallyEdited: false },
        } as ConnectFileItem,
      ];

      const values = { 'height,Dimensions': { value: 20 } };
      const result = await (config as any).applyItemUpdate(selectedEstimateId, parentId, key, values);
      expect(config.loadedElements[0]['height,Dimensions'].value).toBe(20);
      expect(config.loadedElements[0]['height,Dimensions'].isManuallyEdited).toBe(true);
      expect(config.loadedItems[0]['height,Dimensions']).toBeDefined();
      expect(config.loadedItems[0]['height,Dimensions'].value).toBe(20);
      expect(result).toBe(true);
    });

    it('should update element and if parent item is manually edited, should update the original value with the aggregated value', async () => {
      // Setup parent item
      config.loadedItems = [
        {
          id: parentId,
          count: { value: 10, isManuallyEdited: true, originalValue: 5 },
        } as ConnectFileItem,
      ];
      const values = { count: { value: 7 } };
      const result = await (config as any).applyItemUpdate(selectedEstimateId, parentId, key, values);
      expect(config.loadedElements[0].count.value).toBe(7);
      expect(config.loadedItems[0].count.originalValue).toBe(5 + (7 - 1)); // original value + (newValue - prevValue)
      expect(result).toBe(true);
    });

    it('should not update if item not found', async () => {
      config.loadedItems = [];
      const values = { count: { value: 5 } };
      const result = await (config as any).applyItemUpdate(selectedEstimateId, undefined, key, values);
      expect(result).toBeFalsy();
    });

    it('should not update primitive property if unchanged', async () => {
      const values = { 'Product Name,Product': { value: 'YinYin' } };
      const result = await (config as any).applyItemUpdate(selectedEstimateId, undefined, key, values);
      expect(config.loadedItems[0]['Product Name,Product']).toStrictEqual({ value: 'YinYin' });
      expect(result).toBe(true);
    });

    it('should handle PropertyDetail with isManuallyEdited true', async () => {
      config.loadedItems[0].count = { value: 1, isManuallyEdited: true };
      const values = { count: { value: 3 } };
      const result = await (config as any).applyItemUpdate(selectedEstimateId, undefined, key, values);
      expect(config.loadedItems[0].count.value).toBe(3);
      expect(config.loadedItems[0].count.isManuallyEdited).toBe(true);
      expect(result).toBe(true);
    });

    it('should propagate error from updateEstimateItemOrElementOnOPFS', async () => {
      // jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS').mockResolvedValue(true);
      jest.spyOn(config as any, 'updateEstimateItemOrElementOnOPFS').mockRejectedValue(new Error('Persist error'));
      const values = { count: { value: 5 } };
      await expect((config as any).applyItemUpdate(selectedEstimateId, undefined, key, values)).rejects.toThrow(
        'Persist error'
      );
    });

    it('should propagate error from updateEstimateItemOrElementOnOPFS', async () => {
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElement').mockResolvedValue(false);
      config.loadedItems = [
        {
          id: parentId,
          count: { value: 10, isManuallyEdited: true, originalValue: 5 },
        } as ConnectFileItem,
      ];
      const values = { count: { value: 7 } };
      const result = await (config as any).applyItemUpdate(selectedEstimateId, parentId, key, values);
      expect(result).toBe(false);
      expect(console.error).toHaveBeenCalledWith(
        `Failed to update processed items or elements for estimate ${selectedEstimateId}`
      );
    });

    it('should handle primitive item type updates on parent and propagate to children', async () => {
      // Setup - Mock service to update child elements
      jest
        .spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElementOnItemTypeChange')
        .mockImplementation(async (parentId, propertyName, value) => {
          const childElements = (config as any).loadedElementsMap.get(parentId);
          if (childElements) {
            childElements.forEach(child => child[propertyName] = value);
          }
          return true;
        });

      // Act
      const result = await (config as any).applyItemUpdate(selectedEstimateId, undefined, key, { itemType: 'door' });
      
      // Assert
      expect(config.loadedItems[0].itemType).toBe('door');
      expect(typeof config.loadedItems[0].itemType).toBe('string');
      expect(quantityTakeoffOPFSServiceStub.updateEstimateItem).toHaveBeenCalledWith(
        selectedEstimateId,
        key,
        'itemType',
        'door'
      );
      expect(quantityTakeoffOPFSServiceStub.updateEstimateElementOnItemTypeChange).toHaveBeenCalledWith(
        key,
        'itemType',
        'door'
      );
      expect(config[`loadedElementsMap`].get(key)[0].itemType).toBe('door');
      expect(result).toBe(true);
    });

    it('should update all child elements when parent itemType is updated', async () => {
      // Setup
      const parentId = 'parent1';

      // Create parent with 'wall' item type
      config.loadedItems = [
        {
          id: parentId,
          itemType: 'wall',
        } as ConnectFileItem,
      ];

      // Create two children with different item types
      const childElements = [
        { id: 'child1', itemType: 'window', parentId } as ConnectFileItem,
        { id: 'child2', itemType: 'door', parentId } as ConnectFileItem,
      ];
      (config as any).loadedElementsMap.set(parentId, childElements);

      // Mock the service to update child elements
      jest
        .spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElementOnItemTypeChange')
        .mockImplementation(async (parentId, propName, value) => {
          const children = (config as any).loadedElementsMap.get(parentId);
          if (children) children.forEach(child => child[propName] = value);
          return true;
        });

      // Act - Update parent's itemType to 'beam'
      const result = await (config as any).applyItemUpdate(
        selectedEstimateId, undefined, parentId, { itemType: 'beam' }
      );

      // Assert
      // 1. Parent should be updated
      expect(config.loadedItems[0].itemType).toBe('beam');

      // 2. All children should be updated
      const children = (config as any).loadedElementsMap.get(parentId);
      expect(children[0].itemType).toBe('beam');
      expect(children[1].itemType).toBe('beam');

      // 3. Service method should be called correctly
      expect(quantityTakeoffOPFSServiceStub.updateEstimateItem).toHaveBeenCalledWith(
        selectedEstimateId,
        parentId,
        'itemType',
        'beam'
      );
      
      // 4. Result should be true
      expect(result).toBe(true);
    });

    it('should return false if itemType update propagation fails', async () => {
      // Setup
      const values = { itemType: 'door' };
      
      // Mock services - item update succeeds but element propagation fails
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateItem').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElementOnItemTypeChange').mockResolvedValue(false);
      
      // Act
      const result = await (config as any).applyItemUpdate(selectedEstimateId, undefined, key, values);
      
      // Assert
      expect(config.loadedItems[0].itemType).toBe('door');
      expect(quantityTakeoffOPFSServiceStub.updateEstimateItem).toHaveBeenCalledWith(
        selectedEstimateId,
        key,
        'itemType',
        'door'
      );
      expect(quantityTakeoffOPFSServiceStub.updateEstimateElementOnItemTypeChange).toHaveBeenCalledWith(
        key,
        'itemType',
        'door'
      );
      expect(result).toBe(false);
    });
  });

  describe('setLoadedItemsOrElements', () => {
    let config: TakeoffItemGridConfig;
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      config.loadedItems = [];
      (config as any).loadedElementsMap = new Map();
    });

    it('should replace loadedItems when parentId is not provided', () => {
      const items = [
        { id: '1', itemType: 'TypeA' } as ConnectFileItem,
        { id: '2', itemType: 'TypeB' } as ConnectFileItem,
      ];
      // @ts-expect-error: Accessing private method for testing purposes
      config.setLoadedItemsOrElements(items);
      expect(config.loadedItems).toEqual(items);
      expect(config.loadedElements).toEqual([]);
    });

    it('should set loadedElementsMap for given parentId and flatten loadedElements', () => {
      // Initial elements for two parents
      (config as any).loadedElementsMap.set('parent-1', [{ id: '1', itemType: 'OldType1' } as ConnectFileItem]);
      (config as any).loadedElementsMap.set('parent-2', [{ id: '2', itemType: 'OldType2' } as ConnectFileItem]);
      // New elements for parent-1
      const newItems = [
        { id: '3', itemType: 'NewType' } as ConnectFileItem,
        { id: '4', itemType: 'TypeC' } as ConnectFileItem,
      ];
      // @ts-expect-error: Accessing private method for testing purposes
      config.setLoadedItemsOrElements(newItems, 'parent-1');
      // Verify that the map was updated correctly for the specific parent
      expect((config as any).loadedElementsMap.get('parent-1')).toEqual(newItems);
      // loadedElements should be a flat array of all elements from all parents
      expect(config.loadedElements).toEqual([
        { id: '3', itemType: 'NewType' },
        { id: '4', itemType: 'TypeC' },
        { id: '2', itemType: 'OldType2' },
      ]);
      expect(config.loadedItems).toEqual([]);
    });

    it('should handle empty items for a parentId', () => {
      (config as any).loadedElementsMap.set('parent-1', [{ id: '1', itemType: 'OldType1' } as ConnectFileItem]);
      // @ts-expect-error: Accessing private method for testing purposes
      config.setLoadedItemsOrElements([], 'parent-1');
      expect((config as any).loadedElementsMap.get('parent-1')).toEqual([]);
      expect(config.loadedElements).toEqual([]);
    });
  });

  describe('getPropertyTypeForItemProperty', () => {
    let config: TakeoffItemGridConfig;
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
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
    let config: TakeoffItemGridConfig;
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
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

    it('should not update parent descriptive property value if isManuallyEdited is true', () => {
      const parentItem = {
        jobModelId: 'model-1',
        id: 'p6',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: 'A', isManuallyEdited: true },
      } as ConnectFileItem;
      config['updateParentItemOnElementUpdate'](parentItem, 'CustomProp', 'B', 'A');
      expect(parentItem['CustomProp'].value).toBe('A');
      expect((config as any).updateDescriptiveProperty).not.toHaveBeenCalled();
    });
  });

  describe('updateDescriptiveProperty', () => {
    let config: TakeoffItemGridConfig;
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
    });
    it('should not update parent value if there are no children', () => {
      const parentItem = {
        id: 'parent-no-children',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: 'Initial', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      (config as any).loadedElementsMap.set('parent-no-children', []);
      config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(parentItem.CustomProp.value).toBe('Initial');
      expect(parentItem.CustomProp.originalValue).toBe(null);
    });

    it('should set parent value to single child value if only one child', () => {
      const parentItem = {
        id: 'parent-one-child',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: '', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      (config as any).loadedElementsMap.set('parent-one-child', [
        {
          id: 'child1',
          parentId: 'parent-one-child',
          itemType: 'TypeB',
          origin: 'Manual',
          CustomProp: { value: 'X' },
        } as ConnectFileItem,
      ]);
      config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(parentItem.CustomProp.value).toBe('X');
      expect(parentItem.CustomProp.originalValue).toBe('');
    });

    it('should set parent value to child value if all children have same value', () => {
      const parentItem = {
        id: 'parent-all-same',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: '', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      (config as any).loadedElementsMap.set('parent-all-same', [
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
      ]);
      config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(parentItem.CustomProp.value).toBe('A');
      expect(parentItem.CustomProp.originalValue).toBe('');
    });

    it('should set parent value to "Varies" if children have different values', () => {
      const parentItem = {
        id: 'parent-varies',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: '', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      (config as any).loadedElementsMap.set('parent-varies', [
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
      ]);
      config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(parentItem.CustomProp.value).toBe(config.varies);
      expect(parentItem.CustomProp.originalValue).toBe('');
    });

    it('should set parent value to "Varies" if any child value is null/undefined/empty', () => {
      const parentItem = {
        id: 'parent-missing',
        itemType: 'TypeA',
        origin: 'Manual',
        CustomProp: { value: '', originalValue: null, isManuallyEdited: false },
      } as ConnectFileItem;
      (config as any).loadedElementsMap.set('parent-missing', [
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
      ]);
      config['updateDescriptiveProperty'](parentItem, 'CustomProp');
      expect(parentItem.CustomProp.value).toBe(config.varies);
      expect(parentItem.CustomProp.originalValue).toBe('');
    });
  });
});

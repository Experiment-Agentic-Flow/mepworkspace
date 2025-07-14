import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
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
    const values = { count: { value: 10 }, itemType: 'typeA' };
    let config: TakeoffItemGridConfig;
    let opfsService: QuantityTakeoffOPFSService;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      opfsService = TestBed.inject(QuantityTakeoffOPFSService);
      jest.spyOn(console, 'error').mockImplementation(() => {});
    });

    it('should call handleUpdate and return true for successful update', async () => {
      jest.spyOn(config as any, 'handleUpdate').mockReturnValue(Promise.resolve(true));
      const ds = config.getDataSourceConfiguration(selectedEstimateId, parentId) as any;
      const result = await ds[`update`](key, values);
      expect((config as any).handleUpdate).toHaveBeenCalledWith(parentId, selectedEstimateId, key, values);
      expect(result).toBe(true);
    });

    it('should throw error if handleUpdate returns false', async () => {
      jest.spyOn(config as any, 'handleUpdate').mockReturnValue(Promise.resolve(false));
      const ds = config.getDataSourceConfiguration(selectedEstimateId, parentId) as any;
      await expect(await ds.update(key, values)).toThrow('Update failed');
    });

    it('should throw error if handleUpdate throws', async () => {
      jest.spyOn(config as any, 'handleUpdate').mockReturnValue(Promise.reject('error'));
      const ds = config.getDataSourceConfiguration(selectedEstimateId, parentId) as any;
      await expect(await ds.update(key, values)).toThrow();
    });

    it('should call updateEstimateItem for item update when no parentId', async () => {
      jest.spyOn(config as any, 'handleUpdate');
      jest.spyOn(opfsService, 'updateEstimateItem').mockReturnValue(Promise.resolve(true));
      config.loadedItems = [
        {
          id: '1',
          itemDescription: 'Item 1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product': 'YinYin',
        } as ConnectFileItem,
      ];
      const ds = config.getDataSourceConfiguration(selectedEstimateId) as any;
      const result = await ds.update(key, values);
      expect(opfsService.updateEstimateItem).toHaveBeenCalledWith(
        selectedEstimateId,
        expect.objectContaining({ id: key, count: { value: 10 }, itemType: 'typeA' })
      );
      expect(result).toBe(true);
    });

    it('should call updateEstimateElement for element update when parentId is provided', async () => {
      jest.spyOn(config as any, 'handleUpdate');
      jest.spyOn(opfsService, 'updateEstimateElement').mockReturnValue(Promise.resolve(true));
      config.loadedElements = [
        {
          id: '1',
          itemDescription: 'Item 1',
          itemType: QuantityTakeoffItemType.objectType,
          referenceId: 'ref1',
          origin: OriginType.model3D,
          count: { value: 1 },
          'Product Name,Product': 'YinYin',
        } as ConnectFileItem,
      ];
      const ds = config.getDataSourceConfiguration(selectedEstimateId, parentId) as any;
      const result = await ds.update(key, values);
      expect(opfsService.updateEstimateElement).toHaveBeenCalledWith(
        selectedEstimateId,
        expect.objectContaining({ id: key, count: { value: 10 }, itemType: 'typeA' }),
        parentId
      );
      expect(result).toBe(true);
    });
  });
});

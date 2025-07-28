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

      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateElement').mockResolvedValue(true);
      jest.spyOn(quantityTakeoffOPFSServiceStub, 'updateEstimateItem').mockResolvedValue(true);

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
      config.loadedElements = [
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
      const values = { count: { value: 7 } };
      const result = await (config as any).applyItemUpdate(selectedEstimateId, parentId, key, values);
      expect(config.loadedElements[0].count.value).toBe(7);
      expect(config.loadedElements[0].count.isManuallyEdited).toBe(true);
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
  });

  describe('setLoadedItemsOrElements', () => {
    let config: TakeoffItemGridConfig;
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      config.loadedItems = [];
      config.loadedElements = [];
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

    it('should deduplicate loadedElements by id when parentId is provided', () => {
      // Initial elements
      config.loadedElements = [
        { id: '1', itemType: 'OldType' } as ConnectFileItem,
        { id: '2', itemType: 'OldType2' } as ConnectFileItem,
      ];
      // New elements with overlapping id '1'
      const newItems = [
        { id: '1', itemType: 'NewType' } as ConnectFileItem,
        { id: '3', itemType: 'TypeC' } as ConnectFileItem,
      ];
      // @ts-expect-error: Accessing private method for testing purposes
      config.setLoadedItemsOrElements(newItems, 'parent-123');
      // Should remove old '1', keep old '2', add new '1' and '3'
      expect(config.loadedElements).toEqual([
        { id: '2', itemType: 'OldType2' },
        { id: '1', itemType: 'NewType' },
        { id: '3', itemType: 'TypeC' },
      ]);
      expect(config.loadedItems).toEqual([]);
    });
  });

  describe('getPropertyTypeForItemElement', () => {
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
            { propertyName: 'count', pSetName: 'count', propertyType: PropertyType.Number },
          ],
        },
      ];
    });

    it('should return correct propertyType for propertyName only', () => {
      const parentItem = {
        jobModelId: 'model-1',
        id: 'parent-1',
        itemType: 'TypeA',
        origin: 'Manual',
      } as ConnectFileItem;
      expect(config['getPropertyTypeForItemElement'](parentItem, 'Length')).toBe(PropertyType.LengthMeasure);
      expect(config['getPropertyTypeForItemElement'](parentItem, 'Area')).toBe(PropertyType.AreaMeasure);
      expect(config['getPropertyTypeForItemElement'](parentItem, 'Volume')).toBe(PropertyType.VolumeMeasure);
      expect(config['getPropertyTypeForItemElement'](parentItem, 'count')).toBe(PropertyType.Number);
    });

    it('should return correct propertyType for propertyName,pSetName format', () => {
      const parentItem = {
        jobModelId: 'model-1',
        id: 'parent-1',
        itemType: 'TypeA',
        origin: 'Manual',
      } as ConnectFileItem;
      expect(config['getPropertyTypeForItemElement'](parentItem, 'Area,Dims')).toBe(PropertyType.AreaMeasure);
      expect(config['getPropertyTypeForItemElement'](parentItem, 'Length,Dims')).toBe(PropertyType.LengthMeasure);
      expect(config['getPropertyTypeForItemElement'](parentItem, 'NotExist,Set')).toBeUndefined();
    });

    it('should return undefined if no matching jobModelId', () => {
      const parentItem = {
        jobModelId: 'model-2',
        id: 'parent-2',
        itemType: 'TypeA',
        origin: 'Manual',
      } as ConnectFileItem;
      expect(config['getPropertyTypeForItemElement'](parentItem, 'Length')).toBeUndefined();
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
    });

    it('should create new PropertyDetail with correct propertyType if parentItem[prop] is undefined', () => {
      const parentItem = {
        jobModelId: 'model-1',
        id: 'parent-1',
        itemType: 'TypeA',
        origin: 'Manual',
      } as ConnectFileItem;
      config['updateParentItemOnElementUpdate'](parentItem, 'Length', 10, 0);
      expect(parentItem['Length']).toBeDefined();
      expect(parentItem['Length'].propertyType).toBe(PropertyType.LengthMeasure);
      expect(parentItem['Length'].value).toBe(10);
      expect(parentItem['Length'].isManuallyEdited).toBe(false);
    });

    describe('aggregateQuantitativeProperty', () => {
      let config: TakeoffItemGridConfig;
      beforeEach(() => {
        config = TestBed.inject(TakeoffItemGridConfig);
      });

      it('should aggregate quantitative property if propertyType is quantitative', () => {
        const parentItem = {
          jobModelId: 'model-1',
          id: 'parent-1',
          itemType: 'TypeA',
          origin: 'Manual',
          Length: { value: 5, isManuallyEdited: false, propertyType: PropertyType.LengthMeasure },
        } as ConnectFileItem;
        config['updateParentItemOnElementUpdate'](parentItem, 'Length', 10, 5);
        expect(parentItem['Length'].value).toBe(10);
        expect(parentItem['Length'].originalValue).toBe(5);
      });

      describe('aggregateDescriptiveProperty', () => {
        let config: TakeoffItemGridConfig;
        beforeEach(() => {
          config = TestBed.inject(TakeoffItemGridConfig);
        });

        it('should return early if parentItem[prop].isManuallyEdited is true', () => {
          const parentItem = {
            id: 'parent-1',
            itemType: 'TypeA',
            origin: 'Manual',
            CustomProp: { value: 'A', isManuallyEdited: true },
          } as ConnectFileItem;
          config.loadedElements = [
            {
              id: 'e1',
              itemType: 'TypeB',
              origin: 'Manual',
              parentId: 'parent-1',
              CustomProp: { value: 'B' },
            } as ConnectFileItem,
          ];
          const originalValue = parentItem.CustomProp.value;
          config['aggregateDescriptiveProperty'](parentItem, 'CustomProp');
          expect(parentItem.CustomProp.value).toBe(originalValue); // Should not change
        });

        it('should update item level descriptive property using aggregateDescriptiveProperty when property exists', () => {
          const config = TestBed.inject(TakeoffItemGridConfig);
          // Setup parent item with an existing descriptive property
          const parentItem = {
            id: 'parent-1',
            jobModelId: 'job-1',
            itemType: 'TypeA',
            origin: 'Manual',
            description: {
              value: 'oldValue',
              originalValue: null,
              isManuallyEdited: false,
              propertyType: PropertyType.MassMeasure,
            },
          } as ConnectFileItem;
          // Add child elements to loadedElements
          config['loadedElements'] = [
            {
              id: 'child-1',
              parentId: 'parent-1',
              itemType: 'TypeB',
              origin: 'Manual',
              description: { value: 'newValue' },
            },
            {
              id: 'child-2',
              parentId: 'parent-1',
              itemType: 'TypeB',
              origin: 'Manual',
              description: { value: 'newValue' },
            },
          ];
          // Mock getPropertyTypeForItemElement to return Text
          jest.spyOn(config as any, 'getPropertyTypeForItemElement').mockReturnValue(PropertyType.MassMeasure);
          // Spy on aggregateDescriptiveProperty
          const aggSpy = jest.spyOn(config as any, 'aggregateDescriptiveProperty');
          // Call updateParentItemOnElementUpdate for descriptive property
          config['updateParentItemOnElementUpdate'](parentItem, 'description', 'newValue', 'oldValue');
          expect(aggSpy).toHaveBeenCalledWith(parentItem, 'description');
          // Check parent value updated
          expect(parentItem.description.value).toBe('newValue');
        });

        it('should return early if there are no child elements for parent', () => {
          const parentItem = {
            id: 'parent-2',
            itemType: 'TypeA',
            origin: 'Manual',
            CustomProp: { value: 'A', isManuallyEdited: false },
          } as ConnectFileItem;
          config.loadedElements = [];
          const originalValue = parentItem.CustomProp.value;
          config['aggregateDescriptiveProperty'](parentItem, 'CustomProp');
          expect(parentItem.CustomProp.value).toBe(originalValue); // Should not change
        });

        it('should set parent value to single child value if only one child', () => {
          const parentItem = {
            id: 'parent-3',
            itemType: 'TypeA',
            origin: 'Manual',
            CustomProp: { value: '', isManuallyEdited: false },
          } as ConnectFileItem;
          config.loadedElements = [
            {
              id: 'e1',
              itemType: 'TypeB',
              origin: 'Manual',
              parentId: 'parent-3',
              CustomProp: { value: 'X' },
            } as ConnectFileItem,
          ];
          config['aggregateDescriptiveProperty'](parentItem, 'CustomProp');
          expect(parentItem.CustomProp.value).toBe('X');
        });

        it('should set parent value to "Varies" if more than one child and any child is missing value', () => {
          const parentItem = {
            id: 'parent-4',
            itemType: 'TypeA',
            origin: 'Manual',
            CustomProp: { value: '', isManuallyEdited: false },
          } as ConnectFileItem;
          config.loadedElements = [
            {
              id: 'e1',
              itemType: 'TypeB',
              origin: 'Manual',
              parentId: 'parent-4',
              CustomProp: { value: 'A' },
            } as ConnectFileItem,
            {
              id: 'e2',
              itemType: 'TypeB',
              origin: 'Manual',
              parentId: 'parent-4',
              CustomProp: { value: '' },
            } as ConnectFileItem,
          ];
          config['aggregateDescriptiveProperty'](parentItem, 'CustomProp');
          expect(parentItem.CustomProp.value).toBe(config.varies);
        });

        it('should set parent value to "Varies" if more than one child and values differ', () => {
          const parentItem = {
            id: 'parent-5',
            itemType: 'TypeA',
            origin: 'Manual',
            CustomProp: { value: '', isManuallyEdited: false },
          } as ConnectFileItem;
          config.loadedElements = [
            {
              id: 'e1',
              itemType: 'TypeB',
              origin: 'Manual',
              parentId: 'parent-5',
              CustomProp: { value: 'A' },
            } as ConnectFileItem,
            {
              id: 'e2',
              itemType: 'TypeB',
              origin: 'Manual',
              parentId: 'parent-5',
              CustomProp: { value: 'B' },
            } as ConnectFileItem,
          ];
          config['aggregateDescriptiveProperty'](parentItem, 'CustomProp');
          expect(parentItem.CustomProp.value).toBe(config.varies);
        });
      });
    });
  });
});

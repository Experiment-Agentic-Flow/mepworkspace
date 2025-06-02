import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { TakeoffItemGridConfig, ValidEditOperations } from './takeoff-item-grid-config';
import { OriginTypeTranslated } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { QuantityTakeoffService } from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { invisibleUnicodeText } from '../../../constants/constants';
import { PropertyType } from '@hcworkspace/livecount/models/model';
import { MeasurementSystem, Estimate } from '@hcworkspace/shared/estimating/estimates/model';
describe('TakeoffItemGridConfig', () => {
  let stateServiceStub = MockService(StateService, {
    userId$: of('1'),
  });

  const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
    getItemTypes: () => <any>{},
    getDataSourceConfiguration: jest.fn(),
  });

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
      ],
    });
  });

  beforeEach(() => {
    const config = TestBed.inject(TakeoffItemGridConfig);
    config.initializeConfigurations({} as Estimate);
  });

  describe('activePropertiesList', () => {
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

      service.activePropertiesList(mockPropertyInfos as any);

      expect((service as any).active3DPropertiesList).toEqual(mockPropertyInfos);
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

      service.getGridColumns();

      expect(getPropertiesColumnConfigurationsSpy).not.toHaveBeenCalled();
    });
  });

  it('should affect the output of getGridColumns() after setting active3DPropertiesList', () => {
    // Arrange
    const service = TestBed.inject(TakeoffItemGridConfig);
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

    // Act
    service.activePropertiesList(mockPropertyInfos as any);

    const columns = service.getGridColumns();

    expect(columns.length).toBe(6);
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

      expect(configSpy).toHaveBeenCalledExactlyOnceWith('Family Name, other');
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
    it('should return all applicable columns excluding row selector', () => {
      const service = TestBed.inject(TakeoffItemGridConfig);
      service.quantityTakeoffItemDetailColumns = [service.rowSelector, 'item1', 'item2'];

      const result = service.getAllApplicableColumns();

      expect(result).toEqual(['item1', 'item2']);
    });
  });

  describe('getDataSourceConfiguration', () => {
    beforeEach(() => {
      jest.clearAllMocks();
    });

    it('should make a call to configure datasource without parent id when parent id is not sent', () => {
      const service = TestBed.inject(TakeoffItemGridConfig);

      service.getDataSourceConfiguration('estimateId');

      expect(quantityTakeoffServiceStub.getDataSourceConfiguration).toHaveBeenCalledWith({
        filterOptions: { estimateId: 'estimateId' },
      });
    });

    it('should make a call to configure datasource with parent id when parent id is sent', () => {
      const service = TestBed.inject(TakeoffItemGridConfig);

      service.getDataSourceConfiguration('estimateId', 'parent');

      expect(quantityTakeoffServiceStub.getDataSourceConfiguration).toHaveBeenCalledWith({
        filterOptions: { estimateId: 'estimateId', parentId: 'parent' },
      });
    });
  });

  describe('getUnitFor3DPropertyColumn', () => {
    let config: TakeoffItemGridConfig;
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      config.selectedEstimateMeasurementSystem = MeasurementSystem.UsScale;
      (config as any).active3DPropertiesList = [
        {
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Area', pSetName: 'Dimensions', propertyType: PropertyType.AreaMeasure },
            { propertyName: 'Volume', pSetName: 'Dimensions', propertyType: PropertyType.VolumeMeasure },
          ],
        },
      ];
    });

    it('should return the correct unit label for Length (imperial)', () => {
      expect(config.getUnitFor3DPropertyColumn('Length,Dimensions')).toBe(' (ft)');
    });
    it('should return the correct unit label for Area (imperial)', () => {
      expect(config.getUnitFor3DPropertyColumn('Area,Dimensions')).toBe(' (ft²)');
    });
    it('should return the correct unit label for Volume (imperial)', () => {
      expect(config.getUnitFor3DPropertyColumn('Volume,Dimensions')).toBe(' (ft³)');
    });
    it('should return an empty string for unknown property', () => {
      expect(config.getUnitFor3DPropertyColumn('Width,Dimensions')).toBe('');
    });
    it('should return the correct unit label for Length (metric)', () => {
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;
      expect(config.getUnitFor3DPropertyColumn('Length,Dimensions')).toBe(' (m)');
    });
    it('should return the correct unit label for Area (metric)', () => {
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;
      expect(config.getUnitFor3DPropertyColumn('Area,Dimensions')).toBe(' (m²)');
    });
    it('should return the correct unit label for Volume (metric)', () => {
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;
      expect(config.getUnitFor3DPropertyColumn('Volume,Dimensions')).toBe(' (m³)');
    });
  });

  describe('getUnitHeaderForPropertyColumn', () => {
    let config: TakeoffItemGridConfig;
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
    });
    it('should return the correct formatted unit for Length, Area, Volume (imperial)', () => {
      expect(config.getUnitHeaderForPropertyColumn(PropertyType.LengthMeasure, MeasurementSystem.UsScale)).toBe(
        ' (ft)'
      );
      expect(config.getUnitHeaderForPropertyColumn(PropertyType.AreaMeasure, MeasurementSystem.UsScale)).toBe(' (ft²)');
      expect(config.getUnitHeaderForPropertyColumn(PropertyType.VolumeMeasure, MeasurementSystem.UsScale)).toBe(
        ' (ft³)'
      );
    });
    it('should return the correct formatted unit for Length, Area, Volume (metric)', () => {
      expect(config.getUnitHeaderForPropertyColumn(PropertyType.LengthMeasure, MeasurementSystem.MetricScale)).toBe(
        ' (m)'
      );
      expect(config.getUnitHeaderForPropertyColumn(PropertyType.AreaMeasure, MeasurementSystem.MetricScale)).toBe(
        ' (m²)'
      );
      expect(config.getUnitHeaderForPropertyColumn(PropertyType.VolumeMeasure, MeasurementSystem.MetricScale)).toBe(
        ' (m³)'
      );
    });
    it('should return an empty string for unknown property type', () => {
      expect(config.getUnitHeaderForPropertyColumn(9999 as any, MeasurementSystem.UsScale)).toBe('');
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
});

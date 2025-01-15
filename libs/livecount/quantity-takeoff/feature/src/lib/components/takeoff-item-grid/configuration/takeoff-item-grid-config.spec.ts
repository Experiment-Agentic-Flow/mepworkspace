import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@ngneat/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { TakeoffItemGridConfig } from './takeoff-item-grid-config';
import { OriginTypeTranslated } from '@hcworkspace/livecount/quantity-takeoff/model';
import { StateService } from '../../../application-services/state.service';
import { EMPTY, of } from 'rxjs';
import { MockService } from 'ng-mocks';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import {
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { createColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { UnitTypes } from '../../../assets/default-data/unit-definitions';
import { invisibleUnicodeText } from '../../../constants/take-off-item-description.constants';

describe('TakeoffItemGridConfig', () => {
  let stateServiceStub = MockService(StateService, {
    userId$: EMPTY,
  });

  let estimatesApiStub = MockService(EstimatesApi);
  estimatesApiStub.selectedEstimate$ = of({
    measurementSystem: 'US customary units (feet, inches)',
  } as Estimate);

  const quantityTakeoffServiceStub = MockService(QuantityTakeoffService, {
    getItemTypes: () => <any>{},
    getDataSourceConfiguration: () => <any>{},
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

  let quantityTakeoffManagerFacade = MockService(QuantityTakeoffManagerFacade, {
    columnOptions$: EMPTY,
  });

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
        { provide: EstimatesApi, useFactory: () => estimatesApiStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacade },
      ],
    });
  });

  it('should provide the columns to the grid', () => {
    const dataFields = [
      'itemDescription',
      'itemType',
      'origin',
      'documentName',
      'count',
      'length',
      'width',
      'height',
      'netVolume',
      'grossVolume',
      'bottomSurfaceArea',
      'topSurfaceArea',
      'endsSurfaceArea',
      'referenceSideOpeningSurfaceArea',
      'oppositeReferenceSideOpeningSurfaceArea',
      'perimeter',
      'edgePerimeter',
      'edgeSurfaceArea',
      'holeCount',
      'holePerimeter',
      'holeSurfaceArea',
      'referenceSideSurfaceArea',
      'oppositeReferenceSideSurfaceArea',
      'verticalSurfaceArea',
      'elementSurfaceArea',
      'floorSurfaceArea',
      'treadSurfaceArea',
      'sideSurfaceArea',
    ];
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

  it('should set measurement system when selected estimate has a measurement system', () => {
    const config = TestBed.inject(TakeoffItemGridConfig);
    expect(config.selectedEstimateMeasurementSystem).toBeDefined();
    expect(config.selectedEstimateMeasurementSystem).toEqual('US customary units (feet, inches)');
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

  describe('getUnitTypeForColumn', () => {
    it('should return UnitTypes.Length for length type quantities', () => {
      const gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
      const column = 'width';
      expect(gridConfigFactory.getUnitTypeForColumn(column)).toEqual(UnitTypes.Length);
    });
    it('should return UnitTypes.Area for area type quantities', () => {
      const gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
      const column = 'bottomSurfaceArea';
      expect(gridConfigFactory.getUnitTypeForColumn(column)).toEqual(UnitTypes.Area);
    });
    it('should return UnitTypes.Volume for volume type quantities', () => {
      const gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
      const column = 'netVolume';
      expect(gridConfigFactory.getUnitTypeForColumn(column)).toEqual(UnitTypes.Volume);
    });
  });

  describe('getUnitBasedOnTypeAndMeasurementSystem', () => {
    it('should return the appropriate unit based on the unit type and measurement system', () => {
      const gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
      const unitType = UnitTypes.Length;
      const measurementSystem = MeasurementSystem.MetricScale;
      expect(gridConfigFactory.getUnitBasedOnTypeAndMeasurementSystem(unitType, measurementSystem)).toEqual('m');
    });
    it('should return an empty string if the unit type is not found', () => {
      const gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
      const unitType = undefined;
      const measurementSystem = MeasurementSystem.MetricScale;
      expect(gridConfigFactory.getUnitBasedOnTypeAndMeasurementSystem(unitType, measurementSystem)).toEqual('');
    });
    it('should return an empty string if the measurement system is not found', () => {
      const gridConfigFactory = TestBed.inject(TakeoffItemGridConfig);
      const unitType = UnitTypes.Length;
      const measurementSystem = undefined;
      expect(gridConfigFactory.getUnitBasedOnTypeAndMeasurementSystem(unitType, measurementSystem)).toEqual('');
    });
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
      gridConfigFactory.jobModelProperties = ['Family Name, other'];
      const result = gridConfigFactory.getCustomCellDisplayValue(cellData);
      expect(result).toEqual(1);
    });

    it('should return the translated string fro Varies, if the datafield is a property field and value is Varies', () => {
      let cellData = {
        column: {
          dataField: 'Family Name, other',
          name: 'Family Name, other',
        },
        value: 'Varies',
      };

      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = <T>() => {
        return <any>'Varies';
      };

      gridConfigFactory.jobModelProperties = ['Family Name, other'];
      const result = gridConfigFactory.getCustomCellDisplayValue(cellData);
      expect(result).toEqual('Varies');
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
        config.jobModelProperties = [];
        config[`itemDescriptionForUnassigned`] = translatedStringForUnassigned;
      });

      describe('When description contains invisible blank value', () => {
        const cases: { request: string, expected: string }[] = [
          { request: invisibleUnicodeText, expected: translatedStringForUnassigned },
          // The unicode representing blank will be at the start always, but this is just to indicate how we are handling it
          { request: `aBc${invisibleUnicodeText}DeF`, expected: `aBc${translatedStringForUnassigned}DeF` }
        ];

        cases.forEach(({request, expected}) => {
          it('should return the translated UnassignedString', () => {
            const result = config.getCustomCellDisplayValue({ column: { dataField: 'itemDescription' }, value: request });

            expect(result).toEqual(expected);
          });
        });
      });

      describe('When description does NOT contains invisible blank value', () => {
        const cases: { request: string, expected: string }[] = [
          { request: null, expected: undefined },
          { request: undefined, expected: undefined },
          { request: '', expected: '' },
          { request: 'abc', expected: 'abc' }
        ];

        cases.forEach(({request, expected}) => {
          it(`should return ${expected} text for ${request}`, () => {
            const result = config.getCustomCellDisplayValue({ column: { dataField: 'itemDescription' }, value: request });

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
      takeoffItemGridColumnDefinition['itemType'] = createColumnOptions({
        dataField: 'itemType',
        caption: 'Item Type',
        name: 'itemType',
      });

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
});

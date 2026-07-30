import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TranslocoService } from '@jsverse/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { TakeoffItemGridConfig, ValidEditOperations } from './takeoff-item-grid-config';
import {
  OriginType,
  OriginTypeTranslated,
  PsetDefinition,
  MergePropertiesDetail,
  MergePropertiesSourceType,
  getItemTypesByIndustry,
  getPropertyTypeFromPropertyKey,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { Industry } from '@hcworkspace/shared/estimating/industries/model';
import { StateService } from '../../../application-services/state.service';
import { EMPTY, of, Subject } from 'rxjs';
import { Mock, MockService } from 'ng-mocks';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import {
  QuantityTakeoffService,
  QuantityTakeoffOPFSService,
  QuantityTakeoffManagerFacade,
  CustomPropertiesFacade,
  MergePropertiesFacade,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { invisibleUnicodeText } from '../../../constants/constants';
import { AdditionalPsets, Model3D, ProductPsetProperties, PropertyType } from '@hcworkspace/livecount/models/model';
import { Store } from '@ngrx/store';
import { Estimate, MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import { TakeoffItemDataSourceConfig } from './takeoff-item-data-source-config';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { signal } from '@angular/core';

describe('TakeoffItemGridConfig', () => {
  let mockModelsApi: ModelsApi;
  let estimatesApi: EstimatesApi;
  let customPropertiesFacadeMock: CustomPropertiesFacade;
  let mergePropertiesFacadeMock: MergePropertiesFacade;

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
    show3DView$: new Subject<boolean>(),
    getFieldsToProject$: of([]),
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
      key: 'Model3D',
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
  estimatesApi = MockService(EstimatesApi, {
    selectedEstimateMeasurementSystem$: new Subject<MeasurementSystem>(),
    selectedEstimate$: new Subject<Estimate>(),
  });

  mockModelsApi = MockService(ModelsApi, {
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
  });

  beforeEach(() => {
    customPropertiesFacadeMock = MockService(CustomPropertiesFacade, {
      customProperties: signal([]),
      loadCustomProperties: jest.fn(),
    });
    mergePropertiesFacadeMock = MockService(MergePropertiesFacade, {
      mergedProperties: signal([]),
      loadMergedProperties: jest.fn(),
    });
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
        TakeoffItemDataSourceConfig,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: QUANTITY_TAKEOFF_BASE_URI, useFactory: () => 'http://quantityTakeoff.service' },
        { provide: QuantityTakeoffService, useFactory: () => quantityTakeoffServiceStub },
        { provide: QuantityTakeoffOPFSService, useFactory: () => quantityTakeoffOPFSServiceStub },
        { provide: QuantityTakeoffManagerFacade, useFactory: () => quantityTakeoffManagerFacadeStub },
        { provide: Store, useValue: storeMock },
        { provide: ModelsApi, useValue: mockModelsApi },
        { provide: EstimatesApi, useFactory: () => estimatesApi },
        { provide: CustomPropertiesFacade, useFactory: () => customPropertiesFacadeMock },
        { provide: MergePropertiesFacade, useFactory: () => mergePropertiesFacadeMock },
      ],
    });
  });

  beforeEach(() => {
    estimatesApi.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.MetricScale);
    const estimate = { id: 'estimate-123', measurementSystem: MeasurementSystem.MetricScale } as Estimate;
    const config = TestBed.inject(TakeoffItemGridConfig);
    config.initializeConfigurations();
    jest.clearAllMocks();
  });

  describe('show3DView$', () => {
    it('should update is3DViewerVisible property when show3DView$ emits values', () => {
      const config = TestBed.inject(TakeoffItemGridConfig);

      expect(config.is3DViewerVisible).toBe(true); // Default value is true

      // Emit false and verify property updates
      (quantityTakeoffManagerFacadeStub.show3DView$ as Subject<boolean>).next(false);
      expect(config.is3DViewerVisible).toBe(false);

      // Emit true and verify property updates back
      (quantityTakeoffManagerFacadeStub.show3DView$ as Subject<boolean>).next(true);
      expect(config.is3DViewerVisible).toBe(true);
    });
  });

  describe('selectedEstimate$ subscription', () => {
    it('should initialize itemTypes with industry-specific types when selectedEstimate$ emits', () => {
      const config = TestBed.inject(TakeoffItemGridConfig);
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = (key: string) => key as any;

      const estimate = { id: 'estimate-123', industry: Industry.Mechanical } as Estimate;
      (estimatesApi.selectedEstimate$ as Subject<Estimate>).next(estimate);

      const expectedTypes = getItemTypesByIndustry(Industry.Mechanical, true);
      expect(config.itemTypes.length).toEqual(expectedTypes.length);
      expect(config.itemTypes[0].id).toEqual(expectedTypes[0]);
      expect(config.itemTypes[0].name).toEqual(`quantityTakeoffFeature.itemTypes.${expectedTypes[0]}`);
    });
  });

  it('should provide the columns to the grid', () => {
    const dataFields = ['itemDescription', 'itemType', 'origin', 'documentName', 'count'];
    ['12345', '67890'].forEach((model) => {
      dataFields.push(...mockActiveProperties.map((prop) => `${prop.propertyName},${prop.pSetName}_${model}`));
    });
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

    it('should return drawing name(s) if jobModelId is undefined and quantity field has annotation', () => {
      let cellData = {
        column: {
          dataField: 'jobModelId',
          name: 'itemType',
        },
        data: {
          quantity: {
            annotationId: 'annotation-123',
            drawingId: 'drawing-123',
          },
        },
      };

      stateServiceStub.getAllDocumentNames = () => {
        return [{ id: 'drawing-123', name: 'Drawing 1' }];
      };

      const result = gridConfigFactory.getCustomCellDisplayValue(cellData);
      expect(result).toEqual('Drawing 1');
    });

    it('should return multiple drawing name(s) if jobModelId is undefined and quantity field(s) has annotation and different drawing(s)', () => {
      let cellData = {
        column: {
          dataField: 'jobModelId',
          name: 'itemType',
        },
        data: {
          quantity: {
            annotationId: 'annotation-123',
            drawingId: 'drawing-123',
          },
          quantity2: {
            annotationId: 'annotation-456',
            drawingId: 'drawing-456',
          },
        },
      };

      stateServiceStub.getAllDocumentNames = () => {
        return [
          { id: 'drawing-123', name: 'Drawing 1' },
          { id: 'drawing-456', name: 'Drawing 2' },
        ];
      };

      const result = gridConfigFactory.getCustomCellDisplayValue(cellData);
      expect(result).toEqual('Drawing 1, Drawing 2');
    });

    it('should return unique drawing name(s) if jobModelId is undefined and quantity field(s) has annotation and same drawing(s)', () => {
      let cellData = {
        column: {
          dataField: 'jobModelId',
          name: 'itemType',
        },
        data: {
          quantity: {
            annotationId: 'annotation-123',
            drawingId: 'drawing-123',
          },
          quantity2: {
            annotationId: 'annotation-456',
            drawingId: 'drawing-123',
          },
          quantity3: {
            value: 10,
          },
          itemDescription: 'Some description',
          itemType: null,
        },
      };

      stateServiceStub.getAllDocumentNames = () => {
        return [
          { id: 'drawing-123', name: 'Drawing 1' },
          { id: 'drawing-456', name: 'Drawing 2' },
        ];
      };

      const result = gridConfigFactory.getCustomCellDisplayValue(cellData);
      expect(result).toEqual('Drawing 1');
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
      cellDataOrigin.value = OriginType.model3D;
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

  describe('shouldDisplayAnnotationLinkIcon', () => {
    it('should determine when to show annotation link icon for cells', () => {
      const config = TestBed.inject(TakeoffItemGridConfig);
      const mockColumnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);

      config['modelsList'] = [
        {
          id: 'model1',
          activeProperties: [
            { propertyName: 'Property1', pSetName: 'Product', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Property2', pSetName: 'Product', propertyType: PropertyType.AreaMeasure },
            { propertyName: 'Property3', pSetName: 'Product', propertyType: PropertyType.VolumeMeasure },
          ],
        } as Model3D,
      ];

      // Test case 1: When 3D view is visible
      config.is3DViewerVisible = true;
      const cell1 = { column: { name: 'anyColumn' } };
      expect(config.getQuantityCellPropertyType(cell1)).toBeUndefined();

      // Test case 2: When column is count column
      config.is3DViewerVisible = false;
      const countCell = { column: { name: mockColumnDefinition.count.name } };
      expect(config.getQuantityCellPropertyType(countCell)).toBe(PropertyType.Number);

      // Test case 3: For property columns, return the actual property type
      const propertyCell1 = { column: { name: 'Property1,Product_model1' } };
      expect(config.getQuantityCellPropertyType(propertyCell1)).toBe(PropertyType.LengthMeasure);

      const propertyCell2 = { column: { name: 'Property2,Product_model1' } };
      expect(config.getQuantityCellPropertyType(propertyCell2)).toBe(PropertyType.AreaMeasure);

      const propertyCell3 = { column: { name: 'Property3,Product_model1' } };
      expect(config.getQuantityCellPropertyType(propertyCell3)).toBe(PropertyType.VolumeMeasure);

      // Test case 4: When property info is undefined
      const propertyCell4 = { column: { name: 'UnknownProperty' } };
      expect(config.getQuantityCellPropertyType(propertyCell4)).toBeUndefined();
    });

    it('should return custom property type when column matches a custom property', () => {
      const config = TestBed.inject(TakeoffItemGridConfig);
      config.is3DViewerVisible = false;

      // Set custom properties with a known ID
      customPropertiesFacadeMock.customProperties = signal([
        { id: 'cp-001', propertyName: 'Wall Thickness', pSetName: '', propertyType: PropertyType.LengthMeasure },
        { id: 'cp-002', propertyName: 'Category', pSetName: '', propertyType: PropertyType.StringValue },
      ]);

      const customPropCell = { column: { name: 'cp-001' } };
      expect(config.getQuantityCellPropertyType(customPropCell)).toBe(PropertyType.LengthMeasure);

      const customPropCell2 = { column: { name: 'cp-002' } };
      expect(config.getQuantityCellPropertyType(customPropCell2)).toBe(PropertyType.StringValue);
    });

    it('should prioritize custom property over model property lookup', () => {
      const config = TestBed.inject(TakeoffItemGridConfig);
      config.is3DViewerVisible = false;

      // Set up a model whose id and property name collide with the custom property's key,
      // but with a conflicting property type, to prove custom property resolution wins.
      config['modelsList'] = [
        {
          id: 'cp-overlap',
          activeProperties: [{ propertyName: 'cp-overlap', pSetName: '', propertyType: PropertyType.LengthMeasure }],
        } as Model3D,
      ];

      customPropertiesFacadeMock.customProperties = signal([
        { id: 'cp-overlap', propertyName: 'Overlap', pSetName: '', propertyType: PropertyType.AreaMeasure },
      ]);

      const cell = { column: { name: 'cp-overlap' } };
      // Should resolve to the custom property's type, not the conflicting model property's type
      expect(config.getQuantityCellPropertyType(cell)).toBe(PropertyType.AreaMeasure);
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
      const config = TestBed.inject(TakeoffItemGridConfig);

      // Set up 3D properties
      const mockModelsInfos = [
        {
          id: 'model1',
          name: 'Model 1',
          connectFileId: 'file1',
          estimateId: 'estimate-123',

          activeProperties: [
            {
              propertyName: 'Width',
              pSetName: 'Dimensions',
              propertyType: PropertyType.Number,
            },
          ],
        } as Model3D,
      ];
      config[`modelsList`] = mockModelsInfos;

      // Mock the grid column definition methods
      const columnSpy = jest
        .spyOn(config as any, 'getPropertiesColumnConfiguration')
        .mockReturnValue({ name: 'Width,Dimensions_model1' });

      const result = config.getAllApplicableColumns();

      // Should include the 5 default columns plus the 3D property column
      expect(result.length).toBe(6);
      expect(columnSpy).toHaveBeenCalledWith('Width,Dimensions_model1');
      expect(result).toContainEqual({ name: 'Width,Dimensions_model1' });
    });

    it('should return only the default columns if 3D properties are not available', () => {
      const config = TestBed.inject(TakeoffItemGridConfig);

      // Set up 3D properties
      const mockModelsInfos = [
        {
          id: 'model1',
          name: 'Model 1',
          connectFileId: 'file1',
          estimateId: 'estimate-123',
        } as Model3D,
      ];
      config[`modelsList`] = mockModelsInfos;

      const result = config.getAllApplicableColumns();

      // Should include the 5 default columns plus the 3D property column
      expect(result.length).toBe(5);
      expect(result).not.toContainEqual({ name: 'Width,Dimensions' });
    });
  });

  describe('getDataSourceConfiguration', () => {
    let config: TakeoffItemGridConfig;
    let store: Store;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      store = TestBed.inject(Store);
      jest.spyOn(console, 'warn').mockImplementation(() => {});
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should dispatch loadTakeoffManager action when called', () => {
      jest.spyOn(quantityTakeoffManagerFacadeStub, 'loadTakeoffManager');
      const spy = jest.spyOn(TakeoffItemDataSourceConfig.prototype, 'getDataSourceConfiguration');
      config.getDataSourceConfiguration();
      expect(quantityTakeoffManagerFacadeStub.loadTakeoffManager).toHaveBeenCalled();
      expect(spy).toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalledWith('getDataSourceConfiguration called without a valid estimate ID');
    });

    it('should dispatch loadTakeoffManager with parentId', () => {
      jest.spyOn(quantityTakeoffManagerFacadeStub, 'loadTakeoffManager');
      const parentId = 'parent-id-1';
      const spy = jest.spyOn(TakeoffItemDataSourceConfig.prototype, 'getDataSourceConfiguration');
      config.getDataSourceConfiguration(parentId);
      expect(quantityTakeoffManagerFacadeStub.loadTakeoffManager).toHaveBeenCalledWith(parentId);
      expect(spy).toHaveBeenCalled();
      expect(console.warn).toHaveBeenCalledWith('getDataSourceConfiguration called without a valid estimate ID');
    });
  });

  describe('3D Property Column Unit Logic', () => {
    let config: TakeoffItemGridConfig;
    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      config.selectedEstimateMeasurementSystem = MeasurementSystem.UsScale;
      const mockModelsInfos = [
        {
          id: 'model1',
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dims', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Area', pSetName: 'Dims', propertyType: PropertyType.AreaMeasure },
            { propertyName: 'Volume', pSetName: 'Dims', propertyType: PropertyType.VolumeMeasure },
            { propertyName: 'Unknown', pSetName: 'Dims', propertyType: 9999 },
          ],
        } as Model3D,
      ];
      config[`modelsList`] = mockModelsInfos;
    });

    it('should return correct unit for Length (Imperial)', () => {
      expect(config.getUnitFor3DPropertyColumn('Length,Dims_model1')).toBe(' (ft)');
    });
    it('should return correct unit for Area (Imperial)', () => {
      expect(config.getUnitFor3DPropertyColumn('Area,Dims_model1')).toBe(' (ft²)');
    });
    it('should return correct unit for Volume (Imperial)', () => {
      expect(config.getUnitFor3DPropertyColumn('Volume,Dims_model1')).toBe(' (ft³)');
    });
    it('should return empty string for unknown property type', () => {
      expect(config.getUnitFor3DPropertyColumn('Unknown,Dims_model1 ')).toBe('');
    });
    it('should return empty string for missing property', () => {
      expect(config.getUnitFor3DPropertyColumn('NotAProperty,Dims_model1')).toBe('');
    });
    it('should return correct unit for Length (Metric)', () => {
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;
      expect(config.getUnitFor3DPropertyColumn('Length,Dims_model1')).toBe(' (m)');
    });
    it('should return empty string if model id in column name does not exist', () => {
      expect(config.getUnitFor3DPropertyColumn('Length,Dims')).toBe('');
    });
    it('should return correct unit for Area (Metric)', () => {
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;
      expect(config.getUnitFor3DPropertyColumn('Area,Dims_model1')).toBe(' (m²)');
    });
    it('should return correct unit for Volume (Metric)', () => {
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;
      expect(config.getUnitFor3DPropertyColumn('Volume,Dims_model1')).toBe(' (m³)');
    });
  });

  describe('findPropertyInfoByColumnName (getPropertyTypeFromPropertyKey resolution)', () => {
    let config: TakeoffItemGridConfig;
    let mockModelsInfos: Model3D[];

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      config.selectedEstimateMeasurementSystem = MeasurementSystem.UsScale;
      mockModelsInfos = [
        {
          id: 'model1',
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dims', propertyType: PropertyType.LengthMeasure },
            { propertyName: 'Area', pSetName: 'Dims', propertyType: PropertyType.AreaMeasure },
            { propertyName: 'Volume', pSetName: 'Dims', propertyType: PropertyType.VolumeMeasure },
            { propertyName: 'Unknown', pSetName: 'Dims', propertyType: 9999 },
          ],
        } as Model3D,
        {
          id: 'model2',
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dims', propertyType: PropertyType.DoubleValue },
            { propertyName: 'Area', pSetName: 'Dims', propertyType: PropertyType.MassMeasure },
            { propertyName: 'CustomProp', pSetName: 'CustomSet', propertyType: PropertyType.StringValue },
          ],
        } as Model3D,
      ];
      config['modelsList'] = mockModelsInfos;
    });

    it('resolves property from specified model when suffix is provided', () => {
      // Model-specific lookups should return properties from the correct model
      expect(getPropertyTypeFromPropertyKey('Length,Dims_model1', mockModelsInfos, [])).toBe(
        PropertyType.LengthMeasure
      );
      expect(getPropertyTypeFromPropertyKey('Length,Dims_model2', mockModelsInfos, [])).toBe(PropertyType.DoubleValue);
      expect(getPropertyTypeFromPropertyKey('Area,Dims_model1', mockModelsInfos, [])).toBe(PropertyType.AreaMeasure);
      expect(getPropertyTypeFromPropertyKey('Area,Dims_model2', mockModelsInfos, [])).toBe(PropertyType.MassMeasure);
    });

    it('returns undefined for various invalid cases', () => {
      // Case 1: When no suffix is provided
      expect(getPropertyTypeFromPropertyKey('Length,Dims', mockModelsInfos, [])).toBeUndefined();

      // Case 2: When property doesn't exist in any model
      expect(getPropertyTypeFromPropertyKey('NonExistent,NoSuchSet', mockModelsInfos, [])).toBeUndefined();

      // Case 3: When model ID in suffix doesn't exist
      expect(getPropertyTypeFromPropertyKey('Length,Dims_nonexistentmodel', mockModelsInfos, [])).toBeUndefined();

      // Case 4: When modelsList is empty
      expect(getPropertyTypeFromPropertyKey('Length,Dims_model1', [], [])).toBeUndefined();
    });
  });

  describe('updateActivePropertiesInModelsList', () => {
    let config: TakeoffItemGridConfig;
    let activatedDate: Date;

    beforeEach(() => {
      config = TestBed.inject(TakeoffItemGridConfig);
      activatedDate = new Date();
      config[`modelsList`] = [
        {
          id: 'model1',
          activeProperties: [
            { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure, activatedDate },
          ],
        },
        {
          id: 'model2',
          activeProperties: [
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue, activatedDate },
          ],
        },
        {
          id: 'model3',
          activeProperties: [
            { propertyName: 'ProductType', pSetName: 'Product', propertyType: PropertyType.StringValue, activatedDate },
          ],
        },
      ] as any[];
    });

    it('should update active properties for matching models', () => {
      const activePropertiesInfo = [
        {
          jobModelId: 'model1',
          activeProperties: [
            {
              propertyName: 'Length',
              pSetName: 'Dimensions',
              propertyType: PropertyType.LengthMeasure,
              activatedDate,
            } as PsetDefinition,
          ],
        },
        {
          jobModelId: 'model3',
          activeProperties: [
            {
              propertyName: 'Material',
              pSetName: 'Properties',
              propertyType: PropertyType.StringValue,
              activatedDate,
            } as PsetDefinition,
          ],
        },
      ];

      config.updateActivePropertiesInModelsList(activePropertiesInfo);

      expect(config[`modelsList`]).toEqual([
        {
          id: 'model1',
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure, activatedDate },
          ],
        },
        {
          id: 'model2',
          activeProperties: [
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue, activatedDate },
          ],
        },
        {
          id: 'model3',
          activeProperties: [
            { propertyName: 'Material', pSetName: 'Properties', propertyType: PropertyType.StringValue, activatedDate },
          ],
        },
      ]);
    });

    it('should not modify models that are not in the activeProperties list', () => {
      const activePropertiesInfo = [
        {
          jobModelId: 'model1',
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure, activatedDate },
          ],
        },
      ];

      config.updateActivePropertiesInModelsList(activePropertiesInfo);

      expect(config[`modelsList`]).toEqual([
        {
          id: 'model1',
          activeProperties: [
            { propertyName: 'Length', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure, activatedDate },
          ],
        },
        {
          id: 'model2',
          activeProperties: [
            { propertyName: 'ProductName', pSetName: 'Product', propertyType: PropertyType.StringValue, activatedDate },
          ],
        },
        {
          id: 'model3',
          activeProperties: [
            { propertyName: 'ProductType', pSetName: 'Product', propertyType: PropertyType.StringValue, activatedDate },
          ],
        },
      ]);
    });

    it('should handle empty activeProperties list', () => {
      const originalModelsList = [...config[`modelsList`]];
      config.updateActivePropertiesInModelsList([]);

      expect(config[`modelsList`]).toEqual(originalModelsList);
    });

    it('should handle non-matching model IDs', () => {
      const originalModelsList = [...config[`modelsList`]];
      config.updateActivePropertiesInModelsList([
        {
          jobModelId: 'nonexistent',
          activeProperties: [
            { propertyName: 'Width', pSetName: 'Dimensions', propertyType: PropertyType.LengthMeasure, activatedDate },
          ],
        },
      ]);

      expect(config[`modelsList`]).toEqual(originalModelsList);
    });
  });

  describe('getAllApplicableColumns — custom properties', () => {
    it('should include custom property columns after 3D property columns', () => {
      // Arrange
      const cp: PsetDefinition = {
        id: 'cp-001',
        propertyName: 'Wall Thickness',
        pSetName: '',
        propertyType: PropertyType.LengthMeasure,
        activatedDate: new Date('2024-01-01'),
      };
      customPropertiesFacadeMock.customProperties = signal([cp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];

      // Act
      const columns = config.getAllApplicableColumns();

      // Assert: 5 base columns + 1 custom property column
      expect(columns.length).toBe(6);
      expect(columns[5].name).toBe('cp-001');
    });

    it('should use cp.id as column name for custom properties', () => {
      // Arrange
      const cp: PsetDefinition = {
        id: 'cp-unique-id',
        propertyName: 'Duct Width',
        pSetName: '',
        propertyType: PropertyType.LengthMeasure,
        activatedDate: new Date('2024-01-01'),
      };
      customPropertiesFacadeMock.customProperties = signal([cp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];

      // Act
      const columns = config.getAllApplicableColumns();
      const customCol = columns.find((c) => c.name === 'cp-unique-id');

      // Assert
      expect(customCol).toBeDefined();
      expect(customCol.dataField).toBe('cp-unique-id.value');
    });

    it('should use cp.propertyName as caption base for custom properties', () => {
      // Arrange
      const cp: PsetDefinition = {
        id: 'cp-001',
        propertyName: 'Wall Thickness',
        pSetName: '',
        propertyType: PropertyType.LengthMeasure,
        activatedDate: new Date('2024-01-01'),
      };
      customPropertiesFacadeMock.customProperties = signal([cp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];
      estimatesApi.selectedEstimateMeasurementSystem$ = of(MeasurementSystem.MetricScale);
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;

      // Act
      const columns = config.getAllApplicableColumns();
      const customCol = columns.find((c) => c.name === 'cp-001');

      // Assert
      expect(customCol.caption).toContain('Wall Thickness');
    });

    it('should apply correct unit suffix for quantitative custom properties when metric', () => {
      // Arrange
      const cp: PsetDefinition = {
        id: 'cp-length',
        propertyName: 'Wall Thickness',
        pSetName: '',
        propertyType: PropertyType.LengthMeasure,
        activatedDate: new Date('2024-01-01'),
      };
      customPropertiesFacadeMock.customProperties = signal([cp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;

      // Act
      const columns = config.getAllApplicableColumns();
      const customCol = columns.find((c) => c.name === 'cp-length');

      // Assert
      expect(customCol.caption).toBe('Wall Thickness (m)');
      expect(customCol.dataType).toBe('number');
      expect(customCol.alignment).toBe('right');
    });

    it('should apply empty unit suffix for non-quantitative custom properties', () => {
      // Arrange
      const cp: PsetDefinition = {
        id: 'cp-string',
        propertyName: 'Material Grade',
        pSetName: '',
        propertyType: PropertyType.StringValue,
        activatedDate: new Date('2024-01-01'),
      };
      customPropertiesFacadeMock.customProperties = signal([cp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];

      // Act
      const columns = config.getAllApplicableColumns();
      const customCol = columns.find((c) => c.name === 'cp-string');

      // Assert
      expect(customCol.caption).toBe('Material Grade');
      expect(customCol.dataType).toBe('string');
      expect(customCol.alignment).toBe('left');
    });

    it('should sort custom property columns by activatedDate ascending', () => {
      // Arrange — provide in reverse date order to verify sorting
      const cpOlder: PsetDefinition = {
        id: 'cp-older',
        propertyName: 'Older Property',
        pSetName: '',
        propertyType: PropertyType.StringValue,
        activatedDate: new Date('2024-01-01'),
      };
      const cpNewer: PsetDefinition = {
        id: 'cp-newer',
        propertyName: 'Newer Property',
        pSetName: '',
        propertyType: PropertyType.StringValue,
        activatedDate: new Date('2024-06-01'),
      };
      customPropertiesFacadeMock.customProperties = signal([cpNewer, cpOlder]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];

      // Act
      const columns = config.getAllApplicableColumns();
      const customCols = columns.filter((c) => c.name === 'cp-older' || c.name === 'cp-newer');

      // Assert: older activatedDate appears first
      expect(customCols[0].name).toBe('cp-older');
      expect(customCols[1].name).toBe('cp-newer');
    });

    it('should not filter custom property columns when their id matches 3D property column names', () => {
      // Arrange — custom property whose id coincides with a 3D property column name pattern
      const cp: PsetDefinition = {
        id: 'Length,Dims',
        propertyName: 'Length',
        pSetName: 'Dims',
        propertyType: PropertyType.LengthMeasure,
        activatedDate: new Date('2024-01-01'),
      };
      customPropertiesFacadeMock.customProperties = signal([cp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];

      // Act
      const columns = config.getAllApplicableColumns();
      const customCol = columns.find((c) => c.name === 'Length,Dims');

      // Assert: custom property appears regardless of overlap with 3D property names
      expect(customCol).toBeDefined();
    });
  });

  describe('getAllApplicableColumns — merged properties', () => {
    it('should include merged property columns after default columns', () => {
      // Arrange
      const mp: MergePropertiesDetail = {
        id: 'mp-001',
        jobId: 'job-123',
        name: 'Combined Length',
        isActive: true,
        dataType: 'LengthMeasure',
        activatedDate: new Date('2024-03-01'),
        sources: [
          {
            id: 'src-1',
            modelId: 'model-1',
            propertySetName: 'Dims',
            propName: 'Length',
            sourceType: MergePropertiesSourceType.Model3D,
            order: 0,
          },
        ],
      };
      mergePropertiesFacadeMock.mergedProperties = signal([mp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];

      // Act
      const columns = config.getAllApplicableColumns();

      // Assert: 5 base columns + 1 merged property column
      expect(columns.length).toBe(6);
      expect(columns[5].name).toBe('mp-001');
    });

    it('should use mp.id as column name and mp.name as caption base for merged properties', () => {
      // Arrange
      const mp: MergePropertiesDetail = {
        id: 'mp-unique-id',
        jobId: 'job-123',
        name: 'My Merged Prop',
        isActive: true,
        dataType: 'StringValue',
        activatedDate: new Date('2024-03-01'),
        sources: [],
      };
      mergePropertiesFacadeMock.mergedProperties = signal([mp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];

      // Act
      const columns = config.getAllApplicableColumns();
      const mergedCol = columns.find((c) => c.name === 'mp-unique-id');

      // Assert
      expect(mergedCol).toBeDefined();
      expect(mergedCol.dataField).toBe('mp-unique-id.value');
      expect(mergedCol.caption).toBe('My Merged Prop');
    });

    it('should apply correct unit suffix for quantitative merged properties when metric', () => {
      // Arrange
      const mp: MergePropertiesDetail = {
        id: 'mp-length',
        jobId: 'job-123',
        name: 'Total Length',
        isActive: true,
        dataType: 'LengthMeasure',
        activatedDate: new Date('2024-03-01'),
        sources: [],
      };
      mergePropertiesFacadeMock.mergedProperties = signal([mp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];
      config.selectedEstimateMeasurementSystem = MeasurementSystem.MetricScale;

      // Act
      const columns = config.getAllApplicableColumns();
      const mergedCol = columns.find((c) => c.name === 'mp-length');

      // Assert
      expect(mergedCol.caption).toBe('Total Length (m)');
      expect(mergedCol.dataType).toBe('number');
      expect(mergedCol.alignment).toBe('right');
    });

    it('should apply empty unit suffix for non-quantitative merged properties', () => {
      // Arrange
      const mp: MergePropertiesDetail = {
        id: 'mp-string',
        jobId: 'job-123',
        name: 'Combined Description',
        isActive: true,
        dataType: 'StringValue',
        activatedDate: new Date('2024-03-01'),
        sources: [],
      };
      mergePropertiesFacadeMock.mergedProperties = signal([mp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];

      // Act
      const columns = config.getAllApplicableColumns();
      const mergedCol = columns.find((c) => c.name === 'mp-string');

      // Assert
      expect(mergedCol.caption).toBe('Combined Description');
      expect(mergedCol.dataType).toBe('string');
      expect(mergedCol.alignment).toBe('left');
    });

    it('should sort merged property columns by activatedDate ascending', () => {
      // Arrange — provide in reverse date order to verify sorting
      const mpOlder: MergePropertiesDetail = {
        id: 'mp-older',
        jobId: 'job-123',
        name: 'Older Merged',
        isActive: true,
        dataType: 'StringValue',
        activatedDate: new Date('2024-01-01'),
        sources: [],
      };
      const mpNewer: MergePropertiesDetail = {
        id: 'mp-newer',
        jobId: 'job-123',
        name: 'Newer Merged',
        isActive: true,
        dataType: 'StringValue',
        activatedDate: new Date('2024-06-01'),
        sources: [],
      };
      mergePropertiesFacadeMock.mergedProperties = signal([mpNewer, mpOlder]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];

      // Act
      const columns = config.getAllApplicableColumns();
      const mergedCols = columns.filter((c) => c.name === 'mp-older' || c.name === 'mp-newer');

      // Assert: older activatedDate appears first
      expect(mergedCols[0].name).toBe('mp-older');
      expect(mergedCols[1].name).toBe('mp-newer');
    });

    it('should sort merged property columns together with custom and 3D property columns by activatedDate', () => {
      // Arrange — custom property is newer than merged property
      const cp: PsetDefinition = {
        id: 'cp-001',
        propertyName: 'Custom Prop',
        pSetName: '',
        propertyType: PropertyType.StringValue,
        activatedDate: new Date('2024-06-01'),
      };
      const mp: MergePropertiesDetail = {
        id: 'mp-001',
        jobId: 'job-123',
        name: 'Merged Prop',
        isActive: true,
        dataType: 'StringValue',
        activatedDate: new Date('2024-03-01'),
        sources: [],
      };
      customPropertiesFacadeMock.customProperties = signal([cp]);
      mergePropertiesFacadeMock.mergedProperties = signal([mp]);
      const config = TestBed.inject(TakeoffItemGridConfig);
      config['modelsList'] = [];

      // Act
      const columns = config.getAllApplicableColumns();
      const dynamicCols = columns.slice(5); // skip 5 base columns

      // Assert: merged property (March) before custom property (June)
      expect(dynamicCols[0].name).toBe('mp-001');
      expect(dynamicCols[1].name).toBe('cp-001');
    });
  });
});

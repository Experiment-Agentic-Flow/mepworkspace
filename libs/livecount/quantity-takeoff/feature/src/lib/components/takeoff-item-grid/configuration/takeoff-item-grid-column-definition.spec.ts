import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TakeoffItemGridColumnDefinition } from './takeoff-item-grid-column-definition';
import { ItemTypeCellTemplateComponent } from '../templates/item-type-cell-template/item-type-cell-template.component';
import { StateService } from '../../../application-services/state.service';
import { MockService } from 'ng-mocks';
import { InvisibleUnicode, invisibleUnicodeText } from '../../../constants/constants';
import { ValidationCallbackData } from 'devextreme/common';
import { CellValidationComponent } from '../templates/cell-validation/cell-validation.component';
import { OriginType } from '@hcworkspace/livecount/quantity-takeoff/model';

describe('TakeoffItemGridColumnDefinition', () => {
  let stateService: StateService;

  beforeEach(() => {
    stateService = MockService(StateService, {
      getAllDocumentNames: () => {},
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
      providers: [TakeoffItemGridColumnDefinition, { provide: StateService, useFactory: () => stateService }],
    });
  });

  describe('configure takeoff item grid columns', () => {
    const cases = [
      {
        propertyName: 'itemDescription',
        expected: {
          width: 200,
          dataField: 'itemDescription',
          name: 'itemDescription',
          dataType: 'string',
          alignment: 'left',
          allowEditing: true,
          allowFiltering: true,
          allowFixing: true,
        },
      },
      {
        propertyName: 'itemType',
        expected: {
          width: 70,
          dataField: 'itemType',
          name: 'itemType',
          dataType: 'string',
          allowFiltering: true,
          allowFixing: true,
          allowEditing: true,
          customEditCellTemplate: {
            templateName: 'itemTypeLookupTemplate',
            component: ItemTypeCellTemplateComponent,
          },
        },
      },
      {
        propertyName: 'documentName',
        expected: {
          width: 80,
          dataField: 'jobModelId',
          name: 'documentName',
          dataType: 'string',
          filterOperations: ['contains'],
          allowFiltering: true,
        },
      },
      {
        propertyName: 'count',
        expected: {
          width: 85,
          alignment: 'right',
          dataField: 'count.value',
          name: 'count',
          dataType: 'number',
          allowEditing: true,
          allowSearch: true,
          allowFiltering: true,
          visible: true,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => {
          return <any>'caption';
        };

        const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('grid columns', () => {
    let columnDefinition: TakeoffItemGridColumnDefinition;

    beforeEach(() => {
      columnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
    });

    it('should display the item description column', () => {
      expect(columnDefinition.itemDescription.visible).toBeTruthy();
    });

    it('should display the item type column', () => {
      expect(columnDefinition.itemType.visible).toBeTruthy();
    });

    it('should display the document name column', () => {
      expect(columnDefinition.documentName.visible).toBeTruthy();
    });

    it('should return the document name filter expression with multiple file id', () => {
      stateService.getAllDocumentNames = () => {
        return [
          { id: '1-1', name: 'Document 1' },
          { id: '1-2', name: 'Document 1 2' },
        ];
      };
      const result = columnDefinition.documentNameFilterExpression('Document 1');
      expect(result).toEqual([['jobModelId', '=', '1-1'], 'or', ['jobModelId', '=', '1-2']]);
    });
  });

  describe('getPropertiesColumnConfigurations', () => {
    it('should return the column configurations for the specified Property column name', () => {
      const columnName = 'Length, Dimensions';
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const columnConfigurations = definitions.getPropertiesColumnConfigurations(columnName, ' (ft)');
      expect(columnConfigurations.width).toEqual(85);
      expect(columnConfigurations.dataField).toEqual(columnName +'.value');
      expect(columnConfigurations.name).toEqual(columnName);
      expect(columnConfigurations.dataType).toEqual('number');
      expect(columnConfigurations.caption).toEqual('Length (ft)');
      expect(columnConfigurations.allowEditing).toBeTrue();
      expect(columnConfigurations.allowFiltering).toBeTrue();
      expect(columnConfigurations.allowSorting).toBeTrue();
      expect(columnConfigurations.allowSearch).toBeTrue();
      expect(columnConfigurations.visible).toBeTrue();
      expect(columnConfigurations.cellTemplate).toEqual('cellValidationTemplate');
      expect(columnConfigurations.customCellTemplate.templateName).toEqual('cellValidationTemplate');
      expect(columnConfigurations.customCellTemplate.component).toEqual(CellValidationComponent);
    });

    it('should set right alignment for quantitative properties (with unit suffix)', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      
      // Test quantitative property with unit suffix
      const quantitativeColumn = definitions.getPropertiesColumnConfigurations('NetSurfaceArea', ' (ft²)');
      expect(quantitativeColumn.alignment).toBe('right');
      expect(quantitativeColumn.dataType).toBe('number');
    });

    it('should set left alignment for descriptive properties (without unit suffix)', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      
      // Test descriptive property without unit suffix
      const descriptiveColumn = definitions.getPropertiesColumnConfigurations('Level', '');
      expect(descriptiveColumn.alignment).toBe('left');
      expect(descriptiveColumn.dataType).toBe('string');
    });
  });

  describe(TakeoffItemGridColumnDefinition.descriptionCustomValidation.name, () => {
    const cases: { request: string; expected: boolean }[] = [
      { request: null, expected: false },
      { request: undefined, expected: false },
      { request: '', expected: false },
      { request: InvisibleUnicode.ZeroWidthSpace, expected: false },
      { request: InvisibleUnicode.ZeroWidthNonJoiner, expected: false },
      { request: InvisibleUnicode.ZeroWidthJoiner, expected: false },
      { request: invisibleUnicodeText, expected: false },
      { request: `aBc${InvisibleUnicode.ZeroWidthSpace}DeF`, expected: true },
      { request: `aBc${InvisibleUnicode.ZeroWidthNonJoiner}DeF`, expected: true },
      { request: `aBc${InvisibleUnicode.ZeroWidthJoiner}DeF`, expected: true },
      { request: `aBc${invisibleUnicodeText}DeF`, expected: true },
    ];

    cases.forEach((testData) => {
      it(`should return ${testData.expected} for ${testData.request}`, () => {
        const result = TakeoffItemGridColumnDefinition.descriptionCustomValidation({
          value: testData.request,
        } as ValidationCallbackData);

        expect(result).toEqual(testData.expected);
      });
    });
  });

  describe('documentNameFilterExpression', () => {
    const document1 = { id: '1', name: 'aBcD' };
    const document2 = { id: '2', name: 'dEfG' };
    const document3 = { id: '3', name: 'bGhI' };

    beforeEach(() => {
      stateService.getAllDocumentNames = () => [document1, document2, document3];
    });

    // null, undefined and blank cases
    [null, undefined, ' ', ''].forEach((x) => {
      it(`should return empty array when filter is ${x}`, () => {
        const result = TestBed.inject(TakeoffItemGridColumnDefinition).documentNameFilterExpression(x);

        expect(result).toEqual([]);
      });
    });

    // no match
    it('should return the expected filter expression when there are NO matching text', () => {
      const result = TestBed.inject(TakeoffItemGridColumnDefinition).documentNameFilterExpression(
        'TextNotMatchingAnyDocumentName'
      );

      expect(result).toEqual(['jobModelId', '=', '']);
    });

    // match tests
    [
      // same case
      { request: 'a', expectedFilter: [['jobModelId', '=', '1']] },
      // lower case
      { request: 'e', expectedFilter: [['jobModelId', '=', '2']] },
      // upper case
      { request: 'H', expectedFilter: [['jobModelId', '=', '3']] },
      // matching 1 and 2
      { request: 'd', expectedFilter: [['jobModelId', '=', '1'], 'or', ['jobModelId', '=', '2']] },
      // matching 1 and 3
      { request: 'B', expectedFilter: [['jobModelId', '=', '1'], 'or', ['jobModelId', '=', '3']] },
      // matching 2 and 3
      { request: 'g', expectedFilter: [['jobModelId', '=', '2'], 'or', ['jobModelId', '=', '3']] },
    ].forEach((x) => {
      it(`should return the expected filter expression when the filter text is ${x.request}`, () => {
        const result = TestBed.inject(TakeoffItemGridColumnDefinition).documentNameFilterExpression(x.request);

        expect(result).toEqual(x.expectedFilter);
      });
    });
  });

  describe('documentName calculateDisplayValue', () => {
    it('should return the document name when jobModelId is present', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        jobModelId: '1-1',
      };

      stateService.getAllDocumentNames = () => {
        return [{ id: '1-1', name: 'Document 1' }];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('Document 1');
    });

    it('should return drawing name if jobModelId is undefined and quantity field has annotation', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        quantity: {
          annotationId: 'annotation-123',
          drawingId: 'drawing-123',
        },
      };

      stateService.getAllDocumentNames = () => {
        return [{ id: 'drawing-123', name: 'Drawing 1' }];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('Drawing 1');
    });

    it('should return multiple drawing names if jobModelId is undefined and quantity fields have annotations from different drawings', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        quantity: {
          annotationId: 'annotation-123',
          drawingId: 'drawing-123',
        },
        quantity2: {
          annotationId: 'annotation-456',
          drawingId: 'drawing-456',
        },
      };

      stateService.getAllDocumentNames = () => {
        return [
          { id: 'drawing-123', name: 'Drawing 1' },
          { id: 'drawing-456', name: 'Drawing 2' },
        ];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('Drawing 1, Drawing 2');
    });

    it('should return unique drawing names if jobModelId is undefined and quantity fields have annotations from the same drawing', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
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
      };

      stateService.getAllDocumentNames = () => {
        return [
          { id: 'drawing-123', name: 'Drawing 1' },
          { id: 'drawing-456', name: 'Drawing 2' },
        ];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('Drawing 1');
    });
  });

  describe('itemDescription calculateDisplayValue', () => {
    let columnDefinition: TakeoffItemGridColumnDefinition;
    let translocoService: TranslocoService;

    beforeEach(() => {
      columnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      translocoService = TestBed.inject(TranslocoService);
    });

    it('should return the item description as is when it does not contain invisible unicode text', () => {
      const rowData = {
        itemDescription: 'Regular Item Description',
      };

      const result = (columnDefinition.itemDescription.calculateDisplayValue as Function)(rowData);

      expect(result).toBe('Regular Item Description');
    });

    it('should replace invisible unicode text with translated unassigned text', () => {
      const translatedText = 'Unassigned';
      jest.spyOn(translocoService, 'translate').mockReturnValue(translatedText);

      const rowData = {
        itemDescription: invisibleUnicodeText,
      };

      const result = (columnDefinition.itemDescription.calculateDisplayValue as Function)(rowData);

      expect(result).toBe(translatedText);
      expect(translocoService.translate).toHaveBeenCalledWith('quantityTakeoffFeature.itemDescription.unassigned');
    });

    it('should return undefined when itemDescription is null', () => {
      const rowData = {
        itemDescription: null,
      };

      const result = (columnDefinition.itemDescription.calculateDisplayValue as Function)(rowData);

      expect(result).toBeUndefined();
    });
  });

  describe('itemType calculateDisplayValue', () => {
    let columnDefinition: TakeoffItemGridColumnDefinition;
    let translocoService: TranslocoService;

    beforeEach(() => {
      columnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      translocoService = TestBed.inject(TranslocoService);
    });

    it('should return empty string when itemType is null', () => {
      const rowData = {
        itemType: null,
      };

      const result = (columnDefinition.itemType.calculateDisplayValue as Function)(rowData);

      expect(result).toBe('');
    });

    it('should return translated item type for different item types', () => {
      const testCases = [
        { itemType: 'door', expectedKey: 'quantityTakeoffFeature.itemTypes.door', translated: 'Door' },
        { itemType: 'pipe', expectedKey: 'quantityTakeoffFeature.itemTypes.pipe', translated: 'Pipe' },
        { itemType: 'duct', expectedKey: 'quantityTakeoffFeature.itemTypes.duct', translated: 'Duct' },
        { itemType: 'other', expectedKey: 'quantityTakeoffFeature.itemTypes.other', translated: 'Other' },
      ];

      testCases.forEach((testCase) => {
        jest.spyOn(translocoService, 'translate').mockReturnValue(testCase.translated);

        const rowData = { itemType: testCase.itemType };
        const result = (columnDefinition.itemType.calculateDisplayValue as Function)(rowData);

        expect(result).toBe(testCase.translated);
        expect(translocoService.translate).toHaveBeenCalledWith(testCase.expectedKey);
      });
    });
  });

  describe('origin calculateDisplayValue', () => {
    let columnDefinition: TakeoffItemGridColumnDefinition;
    let translocoService: TranslocoService;

    beforeEach(() => {
      columnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
      translocoService = TestBed.inject(TranslocoService);
    });

    it('should return translated "manual" when origin is OriginType.manual', () => {
      const translatedValue = 'Manual';
      jest.spyOn(translocoService, 'translate').mockReturnValue(translatedValue);

      const rowData = {
        origin: OriginType.manual,
      };

      const result = (columnDefinition.origin.calculateDisplayValue as Function)(rowData);

      expect(result).toBe(translatedValue);
      expect(translocoService.translate).toHaveBeenCalledWith('quantityTakeoffFeature.origin.manual');
    });

    it('should return translated "model3D" when origin is OriginType.model3D', () => {
      const translatedValue = '3D Model';
      jest.spyOn(translocoService, 'translate').mockReturnValue(translatedValue);

      const rowData = {
        origin: OriginType.model3D,
      };

      const result = (columnDefinition.origin.calculateDisplayValue as Function)(rowData);

      expect(result).toBe(translatedValue);
      expect(translocoService.translate).toHaveBeenCalledWith('quantityTakeoffFeature.origin.model3D');
    });

    it('should return translated "varies" when origin is OriginType.varies', () => {
      const translatedValue = 'Varies';
      jest.spyOn(translocoService, 'translate').mockReturnValue(translatedValue);

      const rowData = {
        origin: OriginType.varies,
      };

      const result = (columnDefinition.origin.calculateDisplayValue as Function)(rowData);

      expect(result).toBe(translatedValue);
      expect(translocoService.translate).toHaveBeenCalledWith('quantityTakeoffFeature.origin.varies');
    });

    it('should return undefined when origin does not match any OriginType', () => {
      const rowData = {
        origin: 'unknown',
      };

      const result = (columnDefinition.origin.calculateDisplayValue as Function)(rowData as any);

      expect(result).toBeUndefined();
    });
  });

  describe('getPropertiesColumnConfigurations calculateDisplayValue', () => {
  let columnDefinition: TakeoffItemGridColumnDefinition;
  let translocoService: TranslocoService;

  beforeEach(() => {
    columnDefinition = TestBed.inject(TakeoffItemGridColumnDefinition);
    translocoService = TestBed.inject(TranslocoService);
  });

  it('should return translated "Varies" when property value equals "Varies"', () => {
    const translatedValue = 'Varies (translated)';
    jest.spyOn(translocoService, 'translate').mockReturnValue(translatedValue);
    
    const columnName = 'Length,Dimensions';
    const propertyColumn = columnDefinition.getPropertiesColumnConfigurations(columnName, ' (ft)');
    
    const rowData = {
      'Length,Dimensions': {
        value: 'Varies',
      },
    };

    const result = (propertyColumn.calculateDisplayValue as Function)(rowData);

    expect(result).toBe(translatedValue);
    expect(translocoService.translate).toHaveBeenCalledWith('quantityTakeoffFeature.varies');
  });

  it('should return the actual numeric value when property value is not "Varies"', () => {
    const columnName = 'Width,Dimensions';
    const propertyColumn = columnDefinition.getPropertiesColumnConfigurations(columnName, ' (ft)');
    
    const rowData = {
      'Width,Dimensions': {
        value: 10.5,
      },
    };

    const result = (propertyColumn.calculateDisplayValue as Function)(rowData);

    expect(result).toBe(10.5);
  });

  it('should return the actual string value when property value is not "Varies"', () => {
    const columnName = 'Level,Identity Data';
    const propertyColumn = columnDefinition.getPropertiesColumnConfigurations(columnName, '');
    
    const rowData = {
      'Level,Identity Data': {
        value: 'First Floor',
      },
    };

    const result = (propertyColumn.calculateDisplayValue as Function)(rowData);

    expect(result).toBe('First Floor');
  });

  it('should return null when property value is null', () => {
    const columnName = 'Height,Dimensions';
    const propertyColumn = columnDefinition.getPropertiesColumnConfigurations(columnName, ' (ft)');
    
    const rowData = {
      'Height,Dimensions': {
        value: null,
      },
    };

    const result = (propertyColumn.calculateDisplayValue as Function)(rowData);

    expect(result).toBeNull();
  });
});
});

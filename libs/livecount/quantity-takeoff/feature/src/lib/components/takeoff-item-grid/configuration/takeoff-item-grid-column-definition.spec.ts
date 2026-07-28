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
      expect(columnConfigurations.dataField).toEqual(columnName + '.value');
      expect(columnConfigurations.name).toEqual(columnName);
      expect(columnConfigurations.dataType).toEqual('number');
      expect(columnConfigurations.caption).toEqual('Length (ft)');
      expect(columnConfigurations.allowEditing).toBeTrue();
      expect(columnConfigurations.allowFiltering).toBeTrue();
      expect(columnConfigurations.allowSorting).toBeTrue();
      expect(columnConfigurations.allowSearch).toBeTrue();
      expect(columnConfigurations.visible).toBeTrue();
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
    it('should return document name for model-based elements with jobModelId', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        origin: OriginType.model3D,
        jobModelId: 'model-123',
        itemDescription: '3D Pipe',
      };

      stateService.getAllDocumentNames = () => {
        return [{ id: 'model-123', name: 'MEP Model A' }];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('MEP Model A');
    });

    it('should NOT return document name for manual elements with jobModelId only', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        origin: OriginType.manual,
        jobModelId: 'model-456',
        itemDescription: 'Manual Pipe Entry',
        count: { value: 5 },
      };

      stateService.getAllDocumentNames = () => {
        return [{ id: 'model-456', name: 'Should Not Display' }];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('');
    });

    it('should return drawing name for manual elements with drawing annotations', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        origin: OriginType.manual,
        itemDescription: 'Manual Duct from Drawing',
        length: {
          annotationId: 'annotation-789',
          drawingId: 'drawing-789',
          value: 150,
        },
      };

      stateService.getAllDocumentNames = () => {
        return [{ id: 'drawing-789', name: 'Floor Plan Drawing' }];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('Floor Plan Drawing');
    });

    it('should return multiple drawing names for manual elements with annotations from different drawings', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        origin: OriginType.manual,
        itemDescription: 'Manual Element from Multiple Drawings',
        width: {
          annotationId: 'annotation-100',
          drawingId: 'drawing-100',
          value: 50,
        },
        height: {
          annotationId: 'annotation-200',
          drawingId: 'drawing-200',
          value: 30,
        },
      };

      stateService.getAllDocumentNames = () => {
        return [
          { id: 'drawing-100', name: 'Elevation' },
          { id: 'drawing-200', name: 'Section' },
        ];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('Elevation, Section');
    });

    it('should return unique drawing names when multiple annotations reference same drawing', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        origin: OriginType.manual,
        itemDescription: 'HVAC Unit',
        width: {
          annotationId: 'annotation-301',
          drawingId: 'drawing-shared',
          value: 60,
        },
        height: {
          annotationId: 'annotation-302',
          drawingId: 'drawing-shared',
          value: 40,
        },
        depth: {
          annotationId: 'annotation-303',
          drawingId: 'drawing-shared',
          value: 25,
        },
      };

      stateService.getAllDocumentNames = () => {
        return [{ id: 'drawing-shared', name: 'Mechanical Plan' }];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('Mechanical Plan');
    });

    it('should prioritize drawing names over jobModelId for manual elements', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        origin: OriginType.manual,
        jobModelId: 'model-999',
        itemDescription: 'Manual with Both Sources',
        area: {
          annotationId: 'annotation-400',
          drawingId: 'drawing-400',
          value: 120,
        },
      };

      stateService.getAllDocumentNames = () => {
        return [
          { id: 'model-999', name: 'Should Not Show' },
          { id: 'drawing-400', name: 'Should Show' },
        ];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('Should Show');
    });

    it('should return empty string when no document sources exist', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        origin: OriginType.manual,
        itemDescription: 'No Source Element',
        count: { value: 1 },
      };

      stateService.getAllDocumentNames = () => [];

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('');
    });

    it('should handle missing document gracefully', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        origin: OriginType.model3D,
        jobModelId: 'non-existent-id',
      };

      stateService.getAllDocumentNames = () => {
        return [{ id: 'different-id', name: 'Different Doc' }];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toBeUndefined();
    });

    it('should return document name for parent item using sourceFileId', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        origin: OriginType.manual,
        sourceFileId: 'drawing-file-001',
        itemDescription: 'Parent Item with Drawing Source',
      };

      stateService.getAllDocumentNames = () => {
        return [{ id: 'drawing-file-001', name: 'Plumbing Plan' }];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('Plumbing Plan');
    });

    it('should return translated "Varies" when sourceFileId is varies', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const translocoService = TestBed.inject(TranslocoService);
      jest.spyOn(translocoService, 'translate').mockReturnValue('Varies');

      const rowData = {
        origin: OriginType.manual,
        sourceFileId: OriginType.varies,
        itemDescription: 'Parent with Mixed Sources',
      };

      stateService.getAllDocumentNames = () => [];

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toEqual('Varies');
      expect(translocoService.translate).toHaveBeenCalledWith('quantityTakeoffFeature.varies');
    });

    it('should return undefined when sourceFileId does not match any document', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const rowData = {
        origin: OriginType.manual,
        sourceFileId: 'non-existent-drawing',
        itemDescription: 'Parent with Unknown Source',
      };

      stateService.getAllDocumentNames = () => {
        return [{ id: 'different-drawing', name: 'Some Other Drawing' }];
      };

      const result = (definitions.documentName.calculateDisplayValue as Function)(rowData);
      expect(result).toBeUndefined();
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

    const originTestCases = [
      {
        origin: OriginType.manual,
        translatedValue: 'Manual',
        expectedKey: 'quantityTakeoffFeature.origin.manual',
        description: 'manual',
      },
      {
        origin: OriginType.model3D,
        translatedValue: '3D Model',
        expectedKey: 'quantityTakeoffFeature.origin.model3D',
        description: 'model3D',
      },
      {
        origin: OriginType.varies,
        translatedValue: 'Varies',
        expectedKey: 'quantityTakeoffFeature.origin.varies',
        description: 'varies',
      },
    ];

    originTestCases.forEach((testCase) => {
      it(`should return translated "${testCase.description}" when origin is OriginType.${testCase.description}`, () => {
        jest.spyOn(translocoService, 'translate').mockReturnValue(testCase.translatedValue);

        const rowData = {
          origin: testCase.origin,
        };

        const result = (columnDefinition.origin.calculateDisplayValue as Function)(rowData);

        expect(result).toBe(testCase.translatedValue);
        expect(translocoService.translate).toHaveBeenCalledWith(testCase.expectedKey);
      });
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

  describe('getCustomPropertyColumnConfiguration', () => {
    it('should set dataField as id + ".value"', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const column = definitions.getNon3DPropertiesColumnConfiguration('cp-001', 'Wall Thickness', ' (ft)');
      expect(column.dataField).toBe('cp-001.value');
    });

    it('should set name as id', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const column = definitions.getNon3DPropertiesColumnConfiguration('cp-001', 'Wall Thickness', ' (ft)');
      expect(column.name).toBe('cp-001');
    });

    it('should set caption as name + unitSuffix', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const column = definitions.getNon3DPropertiesColumnConfiguration('cp-001', 'Wall Thickness', ' (ft)');
      expect(column.caption).toBe('Wall Thickness (ft)');
    });

    it('should set alignment: "right" and dataType: "number" when unitSuffix is non-empty', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const column = definitions.getNon3DPropertiesColumnConfiguration('cp-001', 'Length', ' (m)');
      expect(column.alignment).toBe('right');
      expect(column.dataType).toBe('number');
    });

    it('should set alignment: "left" and dataType: "string" when unitSuffix is empty string', () => {
      const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
      const column = definitions.getNon3DPropertiesColumnConfiguration('cp-001', 'Category', '');
      expect(column.alignment).toBe('left');
      expect(column.dataType).toBe('string');
    });

    describe('calculateDisplayValue', () => {
      it('should return translated "Varies" when value equals "Varies"', () => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockReturnValue('Varies');
        const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
        const column = definitions.getNon3DPropertiesColumnConfiguration('cp-001', 'Wall Thickness', ' (ft)');

        const result = (column.calculateDisplayValue as Function)({ 'cp-001': { value: 'Varies' } });

        expect(result).toBe('Varies');
        expect(translocoService.translate).toHaveBeenCalledWith('quantityTakeoffFeature.varies');
      });

      it('should return rowData[id]?.value for normal values', () => {
        const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
        const column = definitions.getNon3DPropertiesColumnConfiguration('cp-001', 'Wall Thickness', ' (ft)');

        const result = (column.calculateDisplayValue as Function)({ 'cp-001': { value: 42.5 } });

        expect(result).toBe(42.5);
      });

      it('should return undefined when property is absent from rowData', () => {
        const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
        const column = definitions.getNon3DPropertiesColumnConfiguration('cp-001', 'Wall Thickness', ' (ft)');

        const result = (column.calculateDisplayValue as Function)({});

        expect(result).toBeUndefined();
      });

      it('should return null when property value is null', () => {
        const definitions = TestBed.inject(TakeoffItemGridColumnDefinition);
        const column = definitions.getNon3DPropertiesColumnConfiguration('cp-001', 'Wall Thickness', ' (ft)');

        const result = (column.calculateDisplayValue as Function)({ 'cp-001': { value: null } });

        expect(result).toBeNull();
      });
    });
  });
});

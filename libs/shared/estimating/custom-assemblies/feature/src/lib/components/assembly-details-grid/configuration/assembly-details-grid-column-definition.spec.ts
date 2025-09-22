import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@jsverse/transloco';
import {
  AssemblyDetailsGridColumnDefinition,
  CalculationBaseTypeCombination,
} from './assembly-details-grid-column-definition';
import { AssemblyItemUi, CalculationBaseType } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { Constants } from '../../../util/constants';
import { CustomRule } from 'devextreme/common';

describe('AssemblyDetailsGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [],
      providers: [
        AssemblyDetailsGridColumnDefinition,
        {
          provide: TranslocoService,
          useValue: {
            translate: () => {
              return '';
            },
          },
        },
      ],
    });
  });

  describe('configure assemblies details grid columns', () => {
    const cases = [
      {
        propertyName: 'quotedItem',
        expected: {
          dataField: 'isQuotedItem',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          alignment: 'center',
          width: 60,
          allowHiding: false,
          showEditorAlways: true,
          allowEditing: true,
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          minWidth: 130,
          width: '40%',
          allowHiding: false,
        },
      },
      {
        propertyName: 'size',
        expected: {
          dataField: 'size',
          caption: 'caption',
          cssClass: 'read-only-cell',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          width: 90,
        },
      },
      {
        propertyName: 'base',
        expected: {
          dataField: 'calculationBase',
          caption: 'caption',
          allowSorting: false,
          allowResizing: true,
          allowSearch: false,
          allowFiltering: false,
          allowEditing: true,
          width: 50,
          allowHiding: false,
        },
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0.01 },
          width: 90,
          allowHiding: false,
        },
      },
      {
        propertyName: 'frequency',
        expected: {
          dataField: 'frequency',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0.01 },
          width: 90,
          allowHiding: false,
        },
      },
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          width: 90,
        },
      },
      {
        propertyName: 'installationType',
        expected: {
          dataField: 'installationType',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          width: 90,
        },
      },
      {
        propertyName: 'manufacturerName',
        expected: {
          dataField: 'manufacturerName',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          width: 90,
        },
      },
      {
        propertyName: 'color',
        expected: {
          dataField: 'color',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          width: 90,
        },
      },
      {
        propertyName: 'material',
        expected: {
          dataField: 'material',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          width: 90,
        },
      },
      {
        propertyName: 'finish',
        expected: {
          dataField: 'finish',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          width: 90,
        },
      },
      {
        propertyName: 'totalPrice',
        expected: {
          dataField: 'price',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          width: 120,
        },
      },
      {
        propertyName: 'totalLabor',
        expected: {
          dataField: 'labor',
          caption: 'caption',
          allowResizing: true,
          allowSorting: false,
          allowFiltering: false,
          width: 120,
        },
      },
      {
        propertyName: 'source',
        expected: {
          dataField: 'source',
          caption: 'caption',
          allowSorting: false,
          allowFiltering: false,
          allowResizing: true,
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(columnDefinitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('validateQuantity', () => {
    [10.23, 10].forEach((quantity) => {
      it(`should return true for quantity > 0`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);

        const result = columnDefinitions.validateQuantity({ value: 3 });

        expect(result).toBe(true);
      });
    });

    [0, -2].forEach((quantity) => {
      it(`should return false for quantity < 0`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => {
          return <any>'caption';
        };
        const columnDefinitions = TestBed.inject(AssemblyDetailsGridColumnDefinition);

        const result = columnDefinitions.validateQuantity({ value: quantity });

        expect(result).toBe(false);
      });
    });
  });

  describe('validateBase', () => {
    const expectedBases = [
      {
        baseKey: 'Count',
        baseTranslation: 'Count',
      },
      {
        baseKey: 'Length',
        baseTranslation: 'Length',
      },
      {
        baseKey: 'Absolute',
        baseTranslation: 'Absolute',
      },
    ];

    let getCorrectStrings = (text: string) => {
      if (text === 'assemblies.assemblyDetailsGrid.count') {
        return <any>'Count';
      }
      if (text === 'assemblies.assemblyDetailsGrid.length') {
        return <any>'Length';
      }
      if (text === 'assemblies.assemblyDetailsGrid.absolute') {
        return <any>'Absolute';
      }
    };

    [
      {
        base: 'Count',
        text: 'Count',
      },
      {
        base: 'Length',
        text: 'Length',
      },
      {
        base: 'Absolute',
        text: 'Absolute',
      },
      {
        base: 'Dummy',
        text: 'Count',
      },
    ].forEach((testCase) => {
      it('baseCalculateDisplayValue should return the translated value for base column', () => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockReturnValue(testCase.text);

        const assemblyItem = {
          calculationBase: testCase.base,
        };

        const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);

        expect(assemblyGridDefinition.baseCalculateDisplayValue(assemblyItem)).toEqual(testCase.text);
      });
    });

    it('should lookup the values for base column', () => {
      const transloco = TestBed.inject(TranslocoService);
      transloco.translate = getCorrectStrings;
      const gridConfigFactory = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const result = (gridConfigFactory.base.lookup.dataSource as Function)().store;

      expect(result).toEqual(expectedBases);
    });

    it('should return true for valid base values', () => {
      const gridConfigFactory = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      gridConfigFactory.registerBaseValidationCallback(() => true);
      const rule = gridConfigFactory.base.validationRules[0] as CustomRule;

      expect(rule.validationCallback({ value: CalculationBaseType.Count, data: {} } as any)).toBe(true);
    });

    [
      {
        base: CalculationBaseType.Count,
        message: 'assemblies.assemblyDetailsGrid.baseLengthDesignationValidationMessage',
      },
      {
        base: CalculationBaseType.Length,
        message: 'assemblies.assemblyDetailsGrid.baseCountDesignationValidationMessage',
      },
    ].forEach((testCase) => {
      it(`should return false for invalid base values in ${testCase.base} designation`, () => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => {
          return key as any;
        });
        const gridConfigFactory = TestBed.inject(AssemblyDetailsGridColumnDefinition);
        gridConfigFactory.registerBaseValidationCallback(() => false);
        const rule = gridConfigFactory.base.validationRules[0] as CustomRule;

        const validationParams = {
          value: testCase.base,
          data: {},
          rule: { message: '' },
        } as any;

        expect(rule.validationCallback(validationParams)).toBe(false);
        expect(validationParams.rule.message).toBe(testCase.message);
      });
    });

    it(`should return true if no validateBaseCallback was registered`, () => {
        const gridConfigFactory = TestBed.inject(AssemblyDetailsGridColumnDefinition);
        const rule = gridConfigFactory.base.validationRules[0] as CustomRule;

        expect(rule.validationCallback({} as any)).toBe(true);
      });
  });

  describe('getBaseValues ', () => {
    it('should call allowedBaseValuesCallback and return the expected entries', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      assemblyGridDefinition.registerBaseValuesCallback(() => CalculationBaseTypeCombination.All);

      const entries = assemblyGridDefinition.getBaseValues(null);
      expect(entries.length).toEqual(3);
      expect(entries[0].baseKey).toEqual(CalculationBaseType.Count);
      expect(entries[1].baseKey).toEqual(CalculationBaseType.Length);
      expect(entries[2].baseKey).toEqual(CalculationBaseType.Absolute);
    });

    it('should call allowedBaseValuesCallback and return the expected entries', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      assemblyGridDefinition.registerBaseValuesCallback(() => CalculationBaseTypeCombination.CountAndLength);

      const entries = assemblyGridDefinition.getBaseValues(null);
      expect(entries.length).toEqual(2);
      expect(entries[0].baseKey).toEqual(CalculationBaseType.Count);
      expect(entries[1].baseKey).toEqual(CalculationBaseType.Length);
    });

    it('should NOT call allowedBaseValuesCallback and return the expected entries', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);

      const entries = assemblyGridDefinition.getBaseValues(null);
      expect(entries.length).toEqual(3);
      expect(entries[0].baseKey).toEqual(CalculationBaseType.Count);
      expect(entries[1].baseKey).toEqual(CalculationBaseType.Length);
      expect(entries[2].baseKey).toEqual(CalculationBaseType.Absolute);
    });
  });

  describe('setBaseValue', () => {
    it('should not show sanitized notification when the base value is modified', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const newData: any = {};
      const value = 'count';
      const rowData = { sanitizedProps: { calculationBase: 'NULL' } };

      assemblyGridDefinition.base.setCellValue(newData, value, rowData);
      expect(newData.calculationBase).toEqual('count');
      expect(newData.sanitizedProps.calculationBase).toBeNull();
    });

    it('should not assign sanitized props null when data is modified during import', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const newData: any = {};
      const value = 'count';
      const rowData = { calculationBase: 'length' };

      assemblyGridDefinition.base.setCellValue(newData, value, rowData);
      expect(newData.calculationBase).toEqual('count');
      expect((newData.sanitizedProps || {}).hasOwnProperty('calculationBase')).toBeFalsy();
    });
  });

  describe('setFrequencyValue', () => {
    it('should not show sanitized notification when the frequency value is modified', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const newData: any = {};
      const value = 1.0;
      const rowData = { sanitizedProps: { [Constants.FREQUENCY]: 'NULL' } };

      assemblyGridDefinition.frequency.setCellValue(newData, value, rowData);
      expect(newData[Constants.FREQUENCY]).toEqual(1.0);
      expect(newData.sanitizedProps[Constants.FREQUENCY]).toBeNull();
    });

    it('should not assign sanitized props null when data is modified during import', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const newData: any = {};
      const value = 1.0;
      const rowData = { [Constants.FREQUENCY]: 2.0 };

      assemblyGridDefinition.frequency.setCellValue(newData, value, rowData);
      expect(newData[Constants.FREQUENCY]).toEqual(1.0);
      expect((newData.sanitizedProps || {}).hasOwnProperty(Constants.FREQUENCY)).toBeFalsy();
    });
  });

  describe('setQuantityValue', () => {
    it('should not show sanitized notification when the quantity value is modified', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const newData: any = {};
      const value = 1.0;
      const rowData = { sanitizedProps: { [Constants.QUANTITY]: 'NULL' } };

      assemblyGridDefinition.quantity.setCellValue(newData, value, rowData);
      expect(newData[Constants.QUANTITY]).toEqual(1.0);
      expect(newData.sanitizedProps[Constants.QUANTITY]).toBeNull();
    });

    it('should not assign sanitized props null when data is modified during import', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const newData: any = {};
      const value = 1.0;
      const rowData = { [Constants.QUANTITY]: 2.0 };

      assemblyGridDefinition.quantity.setCellValue(newData, value, rowData);
      expect(newData[Constants.QUANTITY]).toEqual(1.0);
      expect((newData.sanitizedProps || {}).hasOwnProperty(Constants.QUANTITY)).toBeFalsy();
    });
  });
  describe('total labor column', () => {
    it('should return the correct total labor when call calculateCellValue', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const item = { labor: 10, quantity: 5 } as AssemblyItemUi;
      expect(assemblyGridDefinition['totalLabor'].calculateCellValue(item)).toEqual(item.labor * item.quantity);
    });
  });

  describe('total price column ', () => {
    it('should return null if a quotedItem', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const item = { price: 10, quantity: 5, isQuotedItem: true } as AssemblyItemUi;
      expect(assemblyGridDefinition['totalPrice'].calculateCellValue(item)).toBeNull();
    });

    it('should return the correct total price when call calculateCellValue', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyDetailsGridColumnDefinition);
      const item = { price: 10, quantity: 5 } as AssemblyItemUi;
      expect(assemblyGridDefinition['totalPrice'].calculateCellValue(item)).toEqual(item.price * item.quantity);
    });
  });
});

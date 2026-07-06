import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { AssemblyCategory, CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
import { ItemPreviewGridColumnDefinition } from './item-preview-grid-column-definition';

describe('ItemPreviewGridColumnDefinition', () => {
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
      providers: [ItemPreviewGridColumnDefinition],
    });
  });

  describe('column definitions', () => {
    const cases = [
      {
        column: 'colorIndicator',
        expected: {
          alignment: 'center',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'assemblyCategory',
          width: 1,
        },
      },
      {
        column: 'description',
        expected: {
          alignment: 'left',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'itemDescription',
          width: 400,
        },
      },
      {
        column: 'size',
        expected: {
          alignment: 'left',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'size',
          width: 90,
        },
      },
      {
        column: 'count',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'count',
          width: 90,
        },
      },
      {
        column: 'lengthAddition',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'lengthAddition',
          width: 90,
        },
      },
      {
        column: 'parallelRuns',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'parallelRuns',
          width: 90,
        },
      },
      {
        column: 'runsToFill',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'runsToFill',
          width: 90,
        },
      },
      {
        column: 'lengthMultiplier',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'lengthMultiplier',
          width: 90,
        },
      },
      {
        column: 'wireAllowance',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'wireAllowance',
          width: 110,
        },
      },
      {
        column: 'quantity',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'totalQuantity',
          width: 90,
        },
      },
      {
        column: 'labor',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'laborHours',
          width: 90,
        },
      },
      {
        column: 'price',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'unitPrice',
          width: 90,
        },
      },
      {
        column: 'howMany',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'quantity',
          width: 90,
        },
      },
      {
        column: 'howOften',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'frequency',
          width: 90,
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should check the definition of ${testData.column} column`, () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

        expect(definition[testData.column].alignment).toEqual(testData.expected.alignment);
        expect(definition[testData.column].allowEditing).toEqual(testData.expected.allowEditing);
        expect(definition[testData.column].allowResizing).toEqual(testData.expected.allowResizing);
        expect(definition[testData.column].allowSorting).toEqual(testData.expected.allowSorting);
        expect(definition[testData.column].allowReordering).toEqual(testData.expected.allowReordering);
        expect(definition[testData.column].caption).toBeDefined();
        expect(definition[testData.column].dataField).toEqual(testData.expected.dataField);
        expect(definition[testData.column].width).toEqual(testData.expected.width);
      });
    });

    it('should set cellTemplate to precisionOneCell for quantity column', () => {
      const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

      expect(definition.quantity.cellTemplate).toEqual('precisionOneCell');
    });

    it('should set headerCellTemplate to currencyHeaderCell for price column', () => {
      const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

      expect(definition.price.headerCellTemplate).toEqual('currencyHeaderCell');
    });

    it('should set cellTemplate to precisionTwoCell for price column', () => {
      const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

      expect(definition.price.cellTemplate).toEqual('precisionTwoCell');
    });

    it('should set cellTemplate to precisionTwoCell for labor column', () => {
      const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

      expect(definition.labor.cellTemplate).toEqual('precisionTwoCell');
    });

    [
      { calculationBase: CalculationBaseType.Count, text: 'Count' },
      { calculationBase: CalculationBaseType.Length, text: 'Length' },
      { calculationBase: CalculationBaseType.Absolute, text: 'Absolute' },
    ].forEach((testCase) => {
      it(`baseCalculateDisplayValue should return the translated value for ${testCase.text}`, () => {
        const translocoService = TestBed.inject(TranslocoService);
        jest.spyOn(translocoService, 'translate').mockReturnValue(testCase.text);

        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

        expect(definition.baseCalculateDisplayValue({ calculationBase: testCase.calculationBase })).toEqual(
          testCase.text
        );
      });
    });

    describe('step-specific visibility', () => {
      it('parallelRuns should show value for step 1 items', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const rowData = { assemblyCategory: AssemblyCategory.SpecializedBase, parallelRuns: 3 };

        const result = definition.parallelRuns.calculateDisplayValue(rowData);

        expect(result).toEqual(3);
      });

      it('parallelRuns should show blank for step 2/3 items', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const rowData = { assemblyCategory: AssemblyCategory.SpecializedAccessories, parallelRuns: 3 };

        const result = definition.parallelRuns.calculateDisplayValue(rowData);

        expect(result).toEqual('');
      });

      it('runsToFill should show value for step 2 items', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const rowData = { assemblyCategory: AssemblyCategory.SpecializedAccessories, runsToFill: 5 };

        const result = definition.runsToFill.calculateDisplayValue(rowData);

        expect(result).toEqual(5);
      });

      it('runsToFill should show blank for step 1 items', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const rowData = { assemblyCategory: AssemblyCategory.SpecializedBase, runsToFill: 5 };

        const result = definition.runsToFill.calculateDisplayValue(rowData);

        expect(result).toEqual('');
      });

      it('lengthMultiplier should show value for step 3 items', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const rowData = { assemblyCategory: AssemblyCategory.SpecializedWiring, lengthMultiplier: 4 };

        const result = definition.lengthMultiplier.calculateDisplayValue(rowData);

        expect(result).toEqual(4);
      });

      it('lengthMultiplier should show blank for step 1/2 items', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const rowData = { assemblyCategory: AssemblyCategory.SpecializedBase, lengthMultiplier: 4 };

        const result = definition.lengthMultiplier.calculateDisplayValue(rowData);

        expect(result).toEqual('');
      });

      it('wireAllowance should show value for step 3 items', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const rowData = { assemblyCategory: AssemblyCategory.SpecializedWiring, wireAllowance: 10 };

        const result = definition.wireAllowance.calculateDisplayValue(rowData);

        expect(result).toEqual(10);
      });

      it('wireAllowance should show blank for step 1/2 items', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const rowData = { assemblyCategory: AssemblyCategory.SpecializedAccessories, wireAllowance: 10 };

        const result = definition.wireAllowance.calculateDisplayValue(rowData);

        expect(result).toEqual('');
      });
    });

    describe('howOften display value', () => {
      it('should return 1 when calculationBase is Absolute', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const rowData = { calculationBase: CalculationBaseType.Absolute, frequency: 5 };

        const result = definition.howOften.calculateDisplayValue(rowData);

        expect(result).toEqual(1);
      });

      it('should return frequency when calculationBase is not Absolute', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const rowData = { calculationBase: CalculationBaseType.Count, frequency: 3 };

        const result = definition.howOften.calculateDisplayValue(rowData);

        expect(result).toEqual(3);
      });
    });

    describe('labor display value', () => {
      it('should return 0 when laborHours is null/undefined', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

        const result = definition.labor.calculateDisplayValue({ laborHours: undefined });

        expect(result).toEqual(0);
      });

      it('should return laborHours when it has a value', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

        const result = definition.labor.calculateDisplayValue({ laborHours: 2.5 });

        expect(result).toEqual(2.5);
      });
    });

    describe('price display value', () => {
      it('should return 0 when unitPrice is null/undefined', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

        const result = definition.price.calculateDisplayValue({ unitPrice: undefined });

        expect(result).toEqual(0);
      });

      it('should return unitPrice when it has a value', () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

        const result = definition.price.calculateDisplayValue({ unitPrice: 12.99 });

        expect(result).toEqual(12.99);
      });
    });
  });
});

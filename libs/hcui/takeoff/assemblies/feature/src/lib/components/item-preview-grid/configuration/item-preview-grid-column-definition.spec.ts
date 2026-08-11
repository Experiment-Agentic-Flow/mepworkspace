import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { CalculationBaseType } from '@hcworkspace/data-models/estimate-models';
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
    it('should check the definition of groupHeaderLabel column', () => {
      const definition = TestBed.inject(ItemPreviewGridColumnDefinition);

      expect(definition.groupHeaderLabel.alignment).toEqual('center');
      expect(definition.groupHeaderLabel.allowEditing).toEqual(false);
      expect(definition.groupHeaderLabel.allowResizing).toEqual(false);
      expect(definition.groupHeaderLabel.allowSorting).toEqual(false);
      expect(definition.groupHeaderLabel.allowReordering).toEqual(false);
      expect(definition.groupHeaderLabel.allowGrouping).toEqual(true);
      expect(definition.groupHeaderLabel.allowHiding).toEqual(false);
      expect(definition.groupHeaderLabel.groupIndex).toEqual(0);
      expect(definition.groupHeaderLabel.visible).toEqual(false);
      expect(definition.groupHeaderLabel.caption ?? '').toBe('');
      expect(definition.groupHeaderLabel.dataField).toEqual('groupHeaderLabel');
    });

    const standardCases = [
      {
        column: 'description',
        expected: {
          alignment: 'left',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'itemDescription',
          width: 400,
        },
      },
      {
        column: 'size',
        expected: {
          alignment: 'left',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'size',
          width: 90,
        },
      },
      {
        column: 'count',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'count',
          width: 90,
        },
      },
      {
        column: 'length',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'length',
          width: 90,
        },
      },
      {
        column: 'parallelRuns',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'parallelRuns',
          width: 90,
        },
      },
      {
        column: 'runsToFill',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'runsToFill',
          width: 90,
        },
      },
      {
        column: 'lengthMultiplier',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'lengthMultiplier',
          width: 90,
        },
      },
      {
        column: 'lengthAddition',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'lengthAddition',
          width: 90,
        },
      },
      {
        column: 'quantity',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'totalQuantity',
          width: 90,
        },
      },
      {
        column: 'labor',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'laborHours',
          width: 90,
        },
      },
      {
        column: 'price',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'unitPrice',
          width: 90,
        },
      },
      {
        column: 'howMany',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'quantity',
          width: 90,
        },
      },
      {
        column: 'howOften',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: true,
          allowSorting: false,
          allowReordering: true,
          dataField: 'frequency',
          width: 90,
        },
      },
    ];

    standardCases.forEach((testData) => {
      it(`should check the definition of ${testData.column} column`, () => {
        const definition = TestBed.inject(ItemPreviewGridColumnDefinition);
        const columnDefinition = definition[testData.column as keyof ItemPreviewGridColumnDefinition] as any;

        expect(columnDefinition.alignment).toEqual(testData.expected.alignment);
        expect(columnDefinition.allowEditing).toEqual(testData.expected.allowEditing);
        expect(columnDefinition.allowResizing).toEqual(testData.expected.allowResizing);
        expect(columnDefinition.allowSorting).toEqual(testData.expected.allowSorting);
        expect(columnDefinition.allowReordering).toEqual(testData.expected.allowReordering);
        expect(columnDefinition.dataField).toEqual(testData.expected.dataField);
        expect(columnDefinition.caption).toBeDefined();
        expect(columnDefinition.width).toEqual(testData.expected.width);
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

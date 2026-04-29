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
    const cases = [
      {
        column: 'description',
        expected: {
          alignment: 'left',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'itemDescription',
          width: '40%',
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
          width: '15%',
        },
      },
      {
        column: 'base',
        expected: {
          alignment: 'left',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'calculationBase',
          width: '15%',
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
          width: '15%',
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
          width: '15%',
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
  });
});

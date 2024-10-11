import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ItemLibraryGridColumnDefinition } from './item-library-grid-column-definition';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { MockService } from 'ng-mocks';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';

describe('ItemLibraryGridColumnDefinition', () => {
  let subject: ItemLibraryGridColumnDefinition;
  beforeEach(waitForAsync(() => {
    const translocoLocaleService = MockService(TranslocoLocaleService);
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
        ItemLibraryGridColumnDefinition,
        {
          provide: TranslocoLocaleService,
          useFactory: () => translocoLocaleService,
        },
      ],
    });

    subject = TestBed.inject(ItemLibraryGridColumnDefinition);
  }));

  const getColumnForTest = (dataField: string) => {
    return subject.getColumns(false, false, false).find((col) => col.dataField === dataField);
  };

  const getMultiLaborColumnForTest = (dataField: string) => {
    return subject.getColumns(true, false, false).find((col) => col.dataField === dataField);
  };

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should provide columns with correct data fields', () => {
    const columns = subject.getColumns(false, false, false);
    const expectedDataFields = [
      'description',
      'itemProps.catalogNumber',
      'itemProps.itemType',
      'itemProps.laborHours',
      'itemProps.laborQuantity',
      'itemProps.manufacturer',
      'itemProps.material',
      'itemProps.measureType',
      'itemProps.unitPrice',
      'itemProps.priceQuantity',
      'itemProps.size',
    ];
    const actualDataFields = columns.map((c) => c.dataField);

    actualDataFields.sort();
    expectedDataFields.sort();
    expect(actualDataFields).toEqual(expect.arrayContaining(expectedDataFields));
  });

  it('should provide columns that are editable', () => {
    const columns = subject.getColumns(false, false, false);
    expect(columns.every((c) => c.allowEditing)).toBeTruthy();
  });

  it('should provide columns with correct data fields - isAdditionalPricingColumnsEnabled set on true', () => {
    const columns = subject.getColumns(false, true, false);
    const expectedDataFields = [
      'description',
      'itemProps.catalogNumber',
      'itemProps.itemType',
      'itemProps.laborHours',
      'itemProps.laborQuantity',
      'itemProps.manufacturer',
      'itemProps.material',
      'itemProps.measureType',
      'itemProps.unitPrice',
      'itemProps.netPrice',
      'itemProps.discountMultiplier',
      'itemProps.priceQuantity',
      'itemProps.size',
    ];
    const actualDataFields = columns.map((c) => c.dataField);

    actualDataFields.sort();
    expectedDataFields.sort();
    expect(expectedDataFields).toEqual(expect.arrayContaining(actualDataFields));
  });

  it('should provide columns with correct data fields - multiple labor', () => {
    const columns = subject.getColumns(true, false, false);
    const expectedDataFields = [
      'description',
      'itemProps.catalogNumber',
      'itemProps.itemType',
      'itemProps.laborHours',
      'itemProps.labor2Hours',
      'itemProps.labor3Hours',
      'itemProps.necaNormal',
      'itemProps.necaDifficult',
      'itemProps.necaVeryDifficult',
      'itemProps.laborQuantity',
      'itemProps.manufacturer',
      'itemProps.material',
      'itemProps.measureType',
      'itemProps.unitPrice',
      'itemProps.priceQuantity',
      'itemProps.size',
    ];
    const actualDataFields = columns.map((c) => c.dataField);

    actualDataFields.sort();
    expectedDataFields.sort();
    expect(actualDataFields).toEqual(expect.arrayContaining(expectedDataFields));
  });

  it('should provide columns with correct data fields - multiple labor and UK License', () => {
    const columns = subject.getColumns(true, false, false);
    const expectedDataFields = [
      'description',
      'itemProps.catalogNumber',
      'itemProps.itemType',
      'itemProps.laborHours',
      'itemProps.labor2Hours',
      'itemProps.labor3Hours',
      'itemProps.laborQuantity',
      'itemProps.manufacturer',
      'itemProps.material',
      'itemProps.measureType',
      'itemProps.unitPrice',
      'itemProps.priceQuantity',
      'itemProps.size',
    ];
    const actualDataFields = columns.map((c) => c.dataField);

    actualDataFields.sort();
    expectedDataFields.sort();
    expect(actualDataFields).toEqual(expect.arrayContaining(expectedDataFields));
  });

  it('should provide columns that are editable - multiple labor', () => {
    const columns = subject.getColumns(true, false, false);
    expect(columns.every((c) => c.allowEditing)).toBeTruthy();
  });

  it('should provide columns with correct data fields - multiple labor and isAdditionalPricingColumnsEnabled set on true', () => {
    const columns = subject.getColumns(true, false, false);
    const expectedDataFields = [
      'description',
      'itemProps.catalogNumber',
      'itemProps.itemType',
      'itemProps.laborHours',
      'itemProps.labor2Hours',
      'itemProps.labor3Hours',
      'itemProps.necaNormal',
      'itemProps.necaDifficult',
      'itemProps.necaVeryDifficult',
      'itemProps.laborQuantity',
      'itemProps.manufacturer',
      'itemProps.material',
      'itemProps.measureType',
      'itemProps.unitPrice',
      'itemProps.netPrice',
      'itemProps.discountMultiplier',
      'itemProps.priceQuantity',
      'itemProps.size',
    ];
    const actualDataFields = columns.map((c) => c.dataField);

    actualDataFields.sort();
    expectedDataFields.sort();
    expect(expectedDataFields).toEqual(expect.arrayContaining(actualDataFields));
  });

  it('should provide columns with correct data fields - multiple labor, isAdditionalPricingColumnsEnabled and UKLicence', () => {
    const columns = subject.getColumns(true, false, true);
    const expectedDataFields = [
      'description',
      'itemProps.catalogNumber',
      'itemProps.itemType',
      'itemProps.laborHours',
      'itemProps.labor2Hours',
      'itemProps.labor3Hours',
      'itemProps.laborQuantity',
      'itemProps.manufacturer',
      'itemProps.material',
      'itemProps.measureType',
      'itemProps.unitPrice',
      'itemProps.netPrice',
      'itemProps.discountMultiplier',
      'itemProps.priceQuantity',
      'itemProps.size',
    ];
    const actualDataFields = columns.map((c) => c.dataField);

    actualDataFields.sort();
    expectedDataFields.sort();
    expect(expectedDataFields).toEqual(expect.arrayContaining(actualDataFields));
  });


  describe('Description', () => {
    const descriptionField = 'description';
    it('should have a translated caption', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.description.caption',
        })
      );
    });

    it('should be the primary sort column in an ascending order', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          sortIndex: 0,
          sortOrder: 'asc',
        })
      );
    });

    it('should display a required validation message', () => {
      const column = getColumnForTest(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [{ type: 'required', message: 'itemLibrary.columns.description.requiredError' }],
        })
      );
    });
  });

  describe('Unit price', () => {
    let column: MEPColumnOptions;

    beforeEach(() => {
      column = subject.getColumns(true, true, false).find((col) => col.dataField === 'itemProps.unitPrice');
    });

    it('should have a translated caption', () => {
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.price.caption',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow postive numbers to be entered, up to a maximum of 2dp', () => {
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.00', step: 0, showClearButton: false, min: 0 },
        })
      );
    });

    it('should display numbers in the cell as 2dp when not editing', () => {
      expect(column).toEqual(
        expect.objectContaining({
          cellTemplate: 'precisionTwoCell',
        })
      );
    });

    it('should allow only numbers with maximum value of 99999', () => {
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [
            {
              type: 'range',
              min: 0,
              max: 99999,
              message: 'itemLibrary.columns.price.maxRangeError',
            },
          ],
        })
      );
    });

    it('should set net price when unit price is changed', () => {
      const newData = {} as any;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      jest.spyOn(translocoLocaleService, 'localizeNumber').mockReturnValue(80 as any);
      column.setCellValue(newData, 40, { itemProps: { unitPrice: 20, discountMultiplier: 2, netPrice: 40 } });
      expect(newData.itemProps.netPrice).toEqual(80);
      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(80, 'decimal', undefined, {
        maximumFractionDigits: 8,
      });
    });
  });

  describe('Net price', () => {
    let column: MEPColumnOptions;

    beforeEach(() => {
      column = subject.getColumns(true, true, false).find((col) => col.dataField === 'itemProps.netPrice');
    });

    it('should have a translated caption', () => {
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.netPrice.caption',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow postive numbers to be entered, up to a maximum of 2dp', () => {
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.00', step: 0, showClearButton: false, min: 0 },
        })
      );
    });

    it('should display numbers in the cell as 2dp when not editing', () => {
      expect(column).toEqual(
        expect.objectContaining({
          cellTemplate: 'precisionTwoCell',
        })
      );
    });

    it('should allow only numbers with maximum value of 99999', () => {
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [
            {
              type: 'range',
              min: 0,
              max: 99999,
              message: 'itemLibrary.columns.netPrice.maxRangeError',
            },
          ],
        })
      );
    });

    it('should set discount multiplier when net price is changed', () => {
      const newData = {} as any;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      jest.spyOn(translocoLocaleService, 'localizeNumber').mockReturnValue(2 as any);
      column.setCellValue(newData, 80, { itemProps: { unitPrice: 40 } });
      expect(newData.itemProps.discountMultiplier).toEqual(2);
      expect(newData.itemProps.netPrice).toEqual(80);
      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(2, 'decimal', undefined, {
        maximumFractionDigits: 8,
      });
    });

    it('should set discount multiplier and assign unit price value same as net price when net price is changed and unit price is zero', () => {
      const newData = {} as any;
      column.setCellValue(newData, 80, { itemProps: { unitPrice: 0 } });
      expect(newData.itemProps.discountMultiplier).toEqual(1)
      expect(newData.itemProps.netPrice).toEqual(80);
      expect(newData.itemProps.unitPrice).toEqual(80);
    });
  });

  describe('Discount Multiplier', () => {
    let column: MEPColumnOptions;

    beforeEach(() => {
      column = subject.getColumns(true, true, false).find((col) => col.dataField === 'itemProps.discountMultiplier');
    });

    it('should have a translated caption', () => {
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.discountMultiplier.caption',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow positive numbers to be entered, up to a maximum of 3dp', () => {
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
        })
      );
    });

    it('should display numbers in the cell as 3dp when not editing', () => {
      expect(column).toEqual(
        expect.objectContaining({
          cellTemplate: 'precisionThreeCell',
        })
      );
    });

    it('should allow only numbers greater than or equal to 0', () => {
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [
            {
              type: 'range',
              min: 0,
              max: 99999,
              message: 'itemLibrary.columns.discountMultiplier.minRangeError',
            },
          ],
        })
      );
    });

    it('should set net price when discount multiplier is changed', () => {
      const newData = {} as any;
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      jest.spyOn(translocoLocaleService, 'localizeNumber').mockReturnValue(20 as any);
      column.setCellValue(newData, 1, { itemProps: { unitPrice: 20, discountMultiplier: 2, netPrice: 40 } });
      expect(newData.itemProps.netPrice).toEqual(20);
      expect(translocoLocaleService.localizeNumber).toHaveBeenCalledWith(20, 'decimal', undefined, {
        maximumFractionDigits: 8,
      });
    });
  });

  describe('Price quantity', () => {
    const priceQuantity = 'itemProps.priceQuantity';

    it('should have a translated caption', () => {
      const column = getColumnForTest(priceQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.priceQuantity',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getColumnForTest(priceQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow non zero postive numbers to be entered', () => {
      const column = getColumnForTest(priceQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { step: 0, showClearButton: false, min: 1 },
        })
      );
    });
  });

  describe('Labor hours', () => {
    const laborHours = 'itemProps.laborHours';

    it('should have a translated caption', () => {
      const column = getColumnForTest(laborHours);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.laborHours',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getColumnForTest(laborHours);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow positive numbers to be entered, up to a maximum of 3dp', () => {
      const column = getColumnForTest(laborHours);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
        })
      );
    });

    it('should display numbers in the cell as 3dp when not editing', () => {
      const column = getColumnForTest(laborHours);
      expect(column).toEqual(
        expect.objectContaining({
          cellTemplate: 'precisionThreeCell',
        })
      );
    });
  });

  //HON-27772 - TruEst_DEV_MultipleLaborColumns - Combine the tests after the ff is removed
  describe('Labor 2, Labor 3', () => {
    const testCases = [
      {
        column: 'itemProps.labor2Hours',
        caption: 'itemLibrary.columns.labor2Hours',
      },
      {
        column: 'itemProps.labor3Hours',
        caption: 'itemLibrary.columns.labor3Hours',
      },
    ];

    testCases.forEach((testCase) => {
      it(`should have a translated caption for ${testCase.column}`, () => {
        const column = getMultiLaborColumnForTest(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            caption: testCase.caption,
          })
        );
      });

      it(`should be configured as a number column and display right aligned for ${testCase.column}`, () => {
        const column = getMultiLaborColumnForTest(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            alignment: 'right',
            dataType: 'number',
          })
        );
      });

      it(`should only allow positive numbers to be entered, up to a maximum of 3dp for ${testCase.column}`, () => {
        const column = getMultiLaborColumnForTest(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
          })
        );
      });

      it(`should display numbers in the cell as 3dp when not editing for ${testCase.column}`, () => {
        const column = getMultiLaborColumnForTest(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            cellTemplate: 'precisionThreeCell',
          })
        );
      });
    });
  });

  describe('Neca Normal, Neca Difficult, Neca Very Difficult', () => {
    const testCases = [
      {
        column: 'itemProps.necaNormal',
        caption: 'itemLibrary.columns.necaNormal',
      },
      {
        column: 'itemProps.necaDifficult',
        caption: 'itemLibrary.columns.necaDifficult',
      },
      {
        column: 'itemProps.necaVeryDifficult',
        caption: 'itemLibrary.columns.necaVeryDifficult',
      },
    ];

    testCases.forEach((testCase) => {
      it(`should have a translated caption for ${testCase.column}`, () => {
        const column = getMultiLaborColumnForTest(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            caption: testCase.caption,
          })
        );
      });

      it(`should be configured as a number column and display right aligned for ${testCase.column}`, () => {
        const column = getMultiLaborColumnForTest(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            alignment: 'right',
            dataType: 'number',
          })
        );
      });

      it(`should only allow positive numbers to be entered, up to a maximum of 3dp for ${testCase.column}`, () => {
        const column = getMultiLaborColumnForTest(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
          })
        );
      });

      it(`should display numbers in the cell as 3dp when not editing for ${testCase.column}`, () => {
        const column = getMultiLaborColumnForTest(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            cellTemplate: 'precisionThreeCell',
          })
        );
      });
    });
  });

  describe('Labor quantity', () => {
    const laborQuantity = 'itemProps.laborQuantity';

    it('should have a translated caption', () => {
      const column = getColumnForTest(laborQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.laborQuantity',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getColumnForTest(laborQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow values greater than 0 to be entered', () => {
      const column = getColumnForTest(laborQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { step: 0, showClearButton: false, min: 1 },
        })
      );
    });
  });

  describe('MeasureType', () => {
    const measureType = 'itemProps.measureType';

    it('should have a translated caption', () => {
      const column = getColumnForTest(measureType);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.measureType',
        })
      );
    });

    describe('Lookup', () => {
      it('should be configured with measure key values', () => {
        const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
        const measureColumn = subject.getColumns(false, false, false).find((col) => col.dataField === 'itemProps.measureType');

        expect(measureColumn.lookup).toEqual(
          expect.objectContaining({
            dataSource: expect.arrayContaining([
              { key: 'count', text: expect.any(String) },
              { key: 'length', text: expect.any(String) },
            ]),
            valueExpr: 'key',
          })
        );
      });

      it('should be configured to display translated measure values', () => {
        const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
        const measureColumn = subject.getColumns(false, false, false).find((col) => col.dataField === 'itemProps.measureType');

        expect(measureColumn.lookup).toEqual(
          expect.objectContaining({
            dataSource: expect.arrayContaining([
              { key: expect.any(String), text: 'itemLibrary.columns.measureTypeLookup.count' },
              { key: expect.any(String), text: 'itemLibrary.columns.measureTypeLookup.length' },
            ]),
            displayExpr: 'text',
          })
        );
      });
    });
  });
});

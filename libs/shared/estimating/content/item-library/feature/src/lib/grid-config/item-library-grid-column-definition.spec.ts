import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { ItemLibraryGridColumnDefinition } from './item-library-grid-column-definition';
import { MEPColumnOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { WritableSignal, signal } from '@angular/core';
import { MockService } from 'ng-mocks';
import { LaborHoursCellTemplateComponent } from '@hcworkspace/shared/estimating/user-interface/content';
import { provideTranslocoLocale, TranslocoLocaleService } from '@jsverse/transloco-locale';

describe('ItemLibraryGridColumnDefinition', () => {
  let subject: ItemLibraryGridColumnDefinition;

  let mockFeatureFlagsSignal: WritableSignal<boolean>;
  const mockFeatureFlagsApi = MockService(FeatureFlagsApi);

  beforeEach(() => {
    mockFeatureFlagsSignal = signal(false);
    mockFeatureFlagsApi.getFlagStatus = jest.fn(() => mockFeatureFlagsSignal);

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
          provide: FeatureFlagsApi,
          useValue: mockFeatureFlagsApi,
        },
        provideTranslocoLocale(),
      ],
    });

    TestBed.runInInjectionContext(() => {
      subject = TestBed.inject(ItemLibraryGridColumnDefinition);
    });
  });

  const getColumn = (dataField: string) => {
    return subject.getNAColumns().find((col) => col.dataField === dataField);
  };

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should provide NA columns with correct data fields', () => {
    const columns = subject.getNAColumns();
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
      'itemProps.discountMultiplier',
      'itemProps.netPrice',
      'itemProps.priceQuantity',
      'itemProps.size',
    ];
    const actualDataFields = columns.map((c) => c.dataField);

    actualDataFields.sort();
    expectedDataFields.sort();
    expect(actualDataFields).toEqual(expect.arrayContaining(expectedDataFields));
  });

  it('should provide UK columns with correct data fields', () => {
    const columns = subject.getUKColumns();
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
      'itemProps.discountMultiplier',
      'itemProps.netPrice',
      'itemProps.priceQuantity',
      'itemProps.size',
    ];
    const actualDataFields = columns.map((c) => c.dataField);

    actualDataFields.sort();
    expectedDataFields.sort();
    expect(actualDataFields).toEqual(expect.arrayContaining(expectedDataFields));
  });

  it('should provide NA columns that are editable', () => {
    const columns = subject.getNAColumns();
    expect(columns.every((c) => c.allowEditing)).toBeTruthy();
  });

  it('should provide UK columns that are editable - multiple labor', () => {
    const columns = subject.getUKColumns();
    expect(columns.every((c) => c.allowEditing)).toBeTruthy();
  });

  describe('Description', () => {
    const descriptionField = 'description';
    it('should have a translated caption', () => {
      const column = getColumn(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.description.caption',
        })
      );
    });

    it('should not set sort index', () => {
      const column = getColumn(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          sortIndex: undefined,
          sortOrder: undefined,
        })
      );
    });

    it('should display a required validation message', () => {
      const column = getColumn(descriptionField);
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [{ type: 'required', message: 'itemLibrary.columns.description.requiredError' }],
        })
      );
    });

    it('should not hide the column', () => {
      const column = getColumn(descriptionField);
      expect(column.allowHiding).toBeFalsy();
    });
  });

  describe('Unit price', () => {
    let column: MEPColumnOptions;

    beforeEach(() => {
      column = subject.getNAColumns().find((col) => col.dataField === 'itemProps.unitPrice');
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

    it('should only allow numbers up to a maximum of 2dp', () => {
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

    it('should allow only numbers with maximum value of 999999999999', () => {
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [
            {
              type: 'range',
              min: 0,
              max: 999999999999,
              message: 'itemLibrary.columns.price.maxRangeError',
            },
          ],
        })
      );
    });

    it('should set net price when unit price is changed', () => {
      const newData = {} as any;
      column.setCellValue(newData, 40.111, { itemProps: { unitPrice: 20, discountMultiplier: 2, netPrice: 40 } });
      expect(newData.itemProps.netPrice).toEqual(80.22);
    });

    it('should not hide the column', () => {
      expect(column.allowHiding).toBeFalsy();
    });
  });

  describe('Net price', () => {
    let column: MEPColumnOptions;

    beforeEach(() => {
      column = subject.getNAColumns().find((col) => col.dataField === 'itemProps.netPrice');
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

    it('should only allow numbers up to a maximum of 2dp', () => {
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.00', step: 0, showClearButton: false },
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

    it('should allow only numbers greater than or equal to 0', () => {
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [
            {
              type: 'range',
              min: 0,
              message: 'itemLibrary.columns.netPrice.minRangeError',
            },
            {
              type: 'custom',
              reevaluate: true,
              validationCallback: expect.any(Function),
            },
          ],
        })
      );
    });

    it('should set discount multiplier when net price is changed', () => {
      const newData = {} as any;
      column.setCellValue(newData, 80.11, { itemProps: { unitPrice: 40.11 } });
      expect(newData.itemProps.discountMultiplier).toEqual(1.997);
      expect(newData.itemProps.netPrice).toEqual(80.11);
    });

    it('should set discount multiplier and assign unit price value same as net price when net price is changed and unit price is zero', () => {
      const newData = {} as any;
      column.setCellValue(newData, 80, { itemProps: { unitPrice: 0 } });
      expect(newData.itemProps.discountMultiplier).toEqual(1);
      expect(newData.itemProps.netPrice).toEqual(80);
      expect(newData.itemProps.unitPrice).toEqual(80);
    });

    it('should not hide the column', () => {
      expect(column.allowHiding).toBeFalsy();
    });
  });

  describe('net price Range validation', () => {
    it('should reject net price values above the derived discount multiplier cap', () => {
      const translocoService = TestBed.inject(TranslocoService);
      const translocoLocaleService = TestBed.inject(TranslocoLocaleService);
      
      jest.spyOn(translocoLocaleService, 'localizeNumber').mockReturnValue('40.00' as any);
      const translateSpy = jest.spyOn(translocoService, 'translate').mockImplementation((key, params) => {
        if (key === 'itemLibrary.columns.netPrice.netPriceDiscountMultiplierRange') {
          return `max=${(params as any)?.maxNetPrice}` as any;
        }
        return key as any;
      });

      const column = subject.getNAColumns().find((col) => col.dataField === 'itemProps.netPrice');
      const validationRule = column.validationRules[1];
      const rule = { message: '' };

      const isValid = validationRule.validationCallback({
        value: 41,
        data: { itemProps: { unitPrice: 4 } },
        rule,
      });

      expect(isValid).toBe(false);
      expect(translateSpy).toHaveBeenCalledWith('itemLibrary.columns.netPrice.netPriceDiscountMultiplierRange', {
        maxNetPrice: '40.00',
      });
      expect(rule.message).toBe('max=40.00');
    });

    it('should accept net price values within the derived discount multiplier cap', () => {
      const column = subject.getNAColumns().find((col) => col.dataField === 'itemProps.netPrice');
      const validationRule = column.validationRules[1];
      const rule = { message: '' };

      const isValid = validationRule.validationCallback({
        value: 39,
        data: { itemProps: { unitPrice: 4 } },
        rule,
      });

      expect(isValid).toBe(true);
    });

    it('should skip the discount multiplier range validation when unit price is zero', () => {
      const column = subject.getNAColumns().find((col) => col.dataField === 'itemProps.netPrice');
      const validationRule = column.validationRules[1];
      const rule = { message: '' };

      const isValid = validationRule.validationCallback({
        value: 41,
        data: { itemProps: { unitPrice: 0 } },
        rule,
      });

      expect(isValid).toBe(true);
    });

    it('should skip the discount multiplier range validation when unit price is undefined', () => {
      const column = subject.getNAColumns().find((col) => col.dataField === 'itemProps.netPrice');
      const validationRule = column.validationRules[1];
      const rule = { message: '' };

      const isValid = validationRule.validationCallback({
        value: 41,
        data: { itemProps: {} },
        rule,
      });

      expect(isValid).toBe(true);
    });
  });

  describe('Discount Multiplier', () => {
    let column: MEPColumnOptions;

    beforeEach(() => {
      column = subject.getNAColumns().find((col) => col.dataField === 'itemProps.discountMultiplier');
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

    it('should only allow numbers up to a maximum of 3dp', () => {
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.000', step: 0, showClearButton: false },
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
              max: 10.0,
              message: 'itemLibrary.columns.discountMultiplier.maxRangeError',
            },
          ],
        })
      );
    });

    it('should set net price when discount multiplier is changed', () => {
      const newData = {} as any;
      column.setCellValue(newData, 1, { itemProps: { unitPrice: 20, discountMultiplier: 2, netPrice: 40 } });
      expect(newData.itemProps.netPrice).toEqual(20);
    });

    it('should not hide the column', () => {
      expect(column.allowHiding).toBeFalsy();
    });
  });

  describe('Price quantity', () => {
    const priceQuantity = 'itemProps.priceQuantity';

    it('should have a translated caption', () => {
      const column = getColumn(priceQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.priceQuantity',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getColumn(priceQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow non zero postive numbers to be entered', () => {
      const column = getColumn(priceQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { step: 0, showClearButton: false, min: 1 },
        })
      );
    });

    it('should not hide the column', () => {
      const column = getColumn(priceQuantity);
      expect(column.allowHiding).toBeFalsy();
    });
  });

  describe('Labor hours', () => {
    const laborHours = 'itemProps.laborHours';

    it('should have a translated caption', () => {
      const column = getColumn(laborHours);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.laborHours.caption',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getColumn(laborHours);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow numbers up to a maximum of 3dp', () => {
      const column = getColumn(laborHours);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.000', step: 0, showClearButton: false },
        })
      );
    });

    it('should check the customCellTemplate definition for laborHours column', () => {
      const column = getColumn(laborHours);
      expect(column).toEqual(
        expect.objectContaining({
          customCellTemplate: {
            templateName: 'mepLaborHoursCell',
            component: LaborHoursCellTemplateComponent,
          },
        })
      );
    });

    it('should allow only numbers with maximum value of 99999', () => {
      const column = getColumn(laborHours);
      expect(column).toEqual(
        expect.objectContaining({
          validationRules: [
            {
              type: 'range',
              min: 0,
              max: 99999,
              message: 'itemLibrary.columns.laborHours.maxRangeError',
            },
          ],
        })
      );
    });

    it('should not hide the column', () => {
      const column = getColumn(laborHours);
      expect(column.allowHiding).toBeFalsy();
    });
  });

  describe('Labor 2, Labor 3, Neca Normal, Neca Difficult, Neca Very Difficult', () => {
    const testCases = [
      {
        column: 'itemProps.labor2Hours',
        caption: 'itemLibrary.columns.labor2Hours.caption',
        maxRangeError: 'itemLibrary.columns.labor2Hours.maxRangeError',
      },
      {
        column: 'itemProps.labor3Hours',
        caption: 'itemLibrary.columns.labor3Hours.caption',
        maxRangeError: 'itemLibrary.columns.labor3Hours.maxRangeError',
      },
      {
        column: 'itemProps.necaNormal',
        caption: 'itemLibrary.columns.necaNormal.caption',
        maxRangeError: 'itemLibrary.columns.necaNormal.maxRangeError',
      },
      {
        column: 'itemProps.necaDifficult',
        caption: 'itemLibrary.columns.necaDifficult.caption',
        maxRangeError: 'itemLibrary.columns.necaDifficult.maxRangeError',
      },
      {
        column: 'itemProps.necaVeryDifficult',
        caption: 'itemLibrary.columns.necaVeryDifficult.caption',
        maxRangeError: 'itemLibrary.columns.necaVeryDifficult.maxRangeError',
      },
    ];

    testCases.forEach((testCase) => {
      it(`should have a translated caption for ${testCase.column}`, () => {
        const column = getColumn(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            caption: testCase.caption,
          })
        );
      });

      it(`should be configured as a number column and display right aligned for ${testCase.column}`, () => {
        const column = getColumn(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            alignment: 'right',
            dataType: 'number',
          })
        );
      });

      it(`should only allow numbers up to a maximum of 3dp for ${testCase.column}`, () => {
        const column = getColumn(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            editorOptions: { format: '#0.000', step: 0, showClearButton: false },
          })
        );
      });

      it(`${testCase.column} should have LaborHoursCellTemplateComponent custom cell template `, () => {
        const column = getColumn(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            customCellTemplate: {
              templateName: 'mepLaborHoursCell',
              component: LaborHoursCellTemplateComponent,
            },
          })
        );
      });

      it('should allow only numbers with maximum value of 99999', () => {
        const column = getColumn(testCase.column);
        expect(column).toEqual(
          expect.objectContaining({
            validationRules: [
              {
                type: 'range',
                min: 0,
                max: 99999,
                message: testCase.maxRangeError,
              },
            ],
          })
        );
      });
    });
  });

  describe('Labor quantity', () => {
    const laborQuantity = 'itemProps.laborQuantity';

    it('should have a translated caption', () => {
      const column = getColumn(laborQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.laborQuantity',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getColumn(laborQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow values greater than 0 to be entered', () => {
      const column = getColumn(laborQuantity);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { step: 0, showClearButton: false, min: 1 },
        })
      );
    });

    it('should not hide the column', () => {
      const column = getColumn(laborQuantity);
      expect(column.allowHiding).toBeFalsy();
    });
  });

  describe('MeasureType', () => {
    const measureType = 'itemProps.measureType';

    it('should have a translated caption', () => {
      const column = getColumn(measureType);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.measureType',
        })
      );
    });

    describe('Lookup', () => {
      it('should be configured with measure key values', () => {
        const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
        const measureColumn = subject.getNAColumns().find((col) => col.dataField === 'itemProps.measureType');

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
        const measureColumn = subject.getNAColumns().find((col) => col.dataField === 'itemProps.measureType');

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

    it('should not hide the column', () => {
      const column = getColumn(measureType);
      expect(column.allowHiding).toBeFalsy();
    });
  });

  describe('Price code', () => {
    const upcCodeField = 'itemProps.upc';
    const tsiCodeField = 'itemProps.tsi';

    describe('UPC Code (NA)', () => {
      it('should not be included in NA columns when supplier pricing is not enabled', () => {
        const columns = subject.getNAColumns();
        const upcColumn = columns.find((col) => col.dataField === upcCodeField);
        expect(upcColumn).toBeUndefined();
      });

      describe('When supplier pricing is enabled', () => {
        let enabledSubject: ItemLibraryGridColumnDefinition;

        beforeEach(() => {
          mockFeatureFlagsSignal.set(true);
          // Get a fresh instance from TestBed with the updated signal
          enabledSubject = TestBed.inject(ItemLibraryGridColumnDefinition);
        });

        it('should be included in NA columns', () => {
          const columns = enabledSubject.getNAColumns();
          const upcColumn = columns.find((col) => col.dataField === upcCodeField);
          expect(upcColumn).toBeDefined();
        });

        it('should have a translated caption', () => {
          const columns = enabledSubject.getNAColumns();
          const upcColumn = columns.find((col) => col.dataField === upcCodeField);
          expect(upcColumn).toEqual(
            expect.objectContaining({
              caption: 'itemLibrary.columns.priceCode',
            })
          );
        });

        it('should be editable', () => {
          const columns = enabledSubject.getNAColumns();
          const upcColumn = columns.find((col) => col.dataField === upcCodeField);
          expect(upcColumn).toEqual(
            expect.objectContaining({
              allowEditing: true,
            })
          );
        });

        it('should be positioned after priceQuantity column', () => {
          const columns = enabledSubject.getNAColumns();
          const priceQuantityIndex = columns.findIndex((col) => col.dataField === 'itemProps.priceQuantity');
          const upcCodeIndex = columns.findIndex((col) => col.dataField === upcCodeField);
          expect(upcCodeIndex).toBe(priceQuantityIndex + 1);
        });

        it('should trim leading and trailing spaces from value', () => {
          const columns = enabledSubject.getNAColumns();
          const upcColumn = columns.find((col) => col.dataField === upcCodeField);
          const newData = {} as any;
          upcColumn.setCellValue(newData, '  UPC123  ', {});
          expect(newData.itemProps.upc).toBe('UPC123');
        });

        it('should handle non-string values without trimming', () => {
          const columns = enabledSubject.getNAColumns();
          const upcColumn = columns.find((col) => col.dataField === upcCodeField);
          const newData = {} as any;
          const numericValue = 12345;
          upcColumn.setCellValue(newData, numericValue, {});
          expect(newData.itemProps.upc).toBe(12345);
        });

        it('should handle null values', () => {
          const columns = enabledSubject.getNAColumns();
          const upcColumn = columns.find((col) => col.dataField === upcCodeField);
          const newData = {} as any;
          upcColumn.setCellValue(newData, null, {});
          expect(newData.itemProps.upc).toBeNull();
        });

        it('should display a validation message when the value for upc code is to long', () => {
          const columns = enabledSubject.getNAColumns();
          const upcColumn = columns.find((col) => col.dataField === upcCodeField);

          expect(upcColumn).toEqual(
            expect.objectContaining({
              validationRules: [
                { type: 'stringLength', max:20, message: 'itemLibrary.columns.priceCodeMaxLengthError' },
              ],
            })
          );
        });
      });
    });

    describe('TSI Code (UK)', () => {
      it('should not be included in UK columns when supplier pricing is not enabled', () => {
        const columns = subject.getUKColumns();
        const tsiColumn = columns.find((col) => col.dataField === tsiCodeField);
        expect(tsiColumn).toBeUndefined();
      });

      describe('When supplier pricing is enabled', () => {
        let enabledSubject: ItemLibraryGridColumnDefinition;

        beforeEach(() => {
          mockFeatureFlagsSignal.set(true);
          // Get a fresh instance from TestBed with the updated signal
          enabledSubject = TestBed.inject(ItemLibraryGridColumnDefinition);
        });

        it('should be included in UK columns when supplier pricing is enabled', () => {
          const columns = enabledSubject.getUKColumns();
          const tsiColumn = columns.find((col) => col.dataField === tsiCodeField);
          expect(tsiColumn).toBeDefined();
        });

        it('should have a translated caption', () => {
          const columns = enabledSubject.getUKColumns();
          const tsiColumn = columns.find((col) => col.dataField === tsiCodeField);
          expect(tsiColumn).toEqual(
            expect.objectContaining({
              caption: 'itemLibrary.columns.priceCode',
            })
          );
        });

        it('should be editable', () => {
          const columns = enabledSubject.getUKColumns();
          const tsiColumn = columns.find((col) => col.dataField === tsiCodeField);
          expect(tsiColumn).toEqual(
            expect.objectContaining({
              allowEditing: true,
            })
          );
        });

        it('should be positioned after priceQuantity column', () => {
          const columns = enabledSubject.getUKColumns();
          const priceQuantityIndex = columns.findIndex((col) => col.dataField === 'itemProps.priceQuantity');
          const tsiCodeIndex = columns.findIndex((col) => col.dataField === tsiCodeField);
          expect(tsiCodeIndex).toBe(priceQuantityIndex + 1);
        });

        it('should trim leading and trailing spaces from value', () => {
          const columns = enabledSubject.getUKColumns();
          const tsiColumn = columns.find((col) => col.dataField === tsiCodeField);
          const newData = {} as any;
          tsiColumn.setCellValue(newData, '  TSI456  ', {});
          expect(newData.itemProps.tsi).toBe('TSI456');
        });

        it('should handle non-string values without trimming', () => {
          const columns = enabledSubject.getUKColumns();
          const tsiColumn = columns.find((col) => col.dataField === tsiCodeField);
          const newData = {} as any;
          const numericValue = 98765;
          tsiColumn.setCellValue(newData, numericValue, {});
          expect(newData.itemProps.tsi).toBe(98765);
        });

        it('should handle null values', () => {
          const columns = enabledSubject.getUKColumns();
          const tsiColumn = columns.find((col) => col.dataField === tsiCodeField);
          const newData = {} as any;
          tsiColumn.setCellValue(newData, null, {});
          expect(newData.itemProps.tsi).toBeNull();
        });

        it('should display a validation message when the value for tsi code is to long', () => {
          const columns = enabledSubject.getUKColumns();
          const tsiColumn = columns.find((col) => col.dataField === tsiCodeField);

          expect(tsiColumn).toEqual(
            expect.objectContaining({
              validationRules: [
                { type: 'stringLength', max: 20, message: 'itemLibrary.columns.priceCodeMaxLengthError' },
              ],
            })
          );
        });
      });
    });
  });
});

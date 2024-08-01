import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ItemLibraryGridColumnDefinition } from './item-library-grid-column-definition';

describe('ItemLibraryGridColumnDefinition', () => {
  let subject: ItemLibraryGridColumnDefinition;
  beforeEach(waitForAsync(() => {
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
      providers: [ItemLibraryGridColumnDefinition],
    });

    subject = TestBed.inject(ItemLibraryGridColumnDefinition);
  }));

  const getColumnForTest = (dataField: string) => {
    return subject.getColumns(false).find((col) => col.dataField === dataField);
  };

  const getMultiLaborColumnForTest = (dataField: string) => {
    return subject.getColumns(true).find((col) => col.dataField === dataField);
  };

  it('should create', () => {
    expect(subject).toBeTruthy();
  });

  it('should provide columns with correct data fields', () => {
    const columns = subject.getColumns(false);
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
    const columns = subject.getColumns(false);
    expect(columns.every((c) => c.allowEditing)).toBeTruthy();
  });

  it('should provide columns with correct data fields - multiple labor', () => {
    const columns = subject.getColumns(true)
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

  it('should provide columns that are editable - multiple labor', () => {
    const columns = subject.getColumns(true);
    expect(columns.every((c) => c.allowEditing)).toBeTruthy();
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
    const unitPriceField = 'itemProps.unitPrice';
    it('should have a translated caption', () => {
      const column = getColumnForTest(unitPriceField);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.price.caption',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getColumnForTest(unitPriceField);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow postive numbers to be entered, up to a maximum of 2dp', () => {
      const column = getColumnForTest(unitPriceField);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.00', step: 0, showClearButton: false, min: 0 },
        })
      );
    });

    it('should display numbers in the cell as 2dp when not editing', () => {
      const column = getColumnForTest(unitPriceField);
      expect(column).toEqual(
        expect.objectContaining({
          cellTemplate: 'precisionTwoCell',
        })
      );
    });

    it('should allow only numbers with maximum value of 99999', () => {
      const column = getColumnForTest(unitPriceField);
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

  describe('Labor 2 hours', () => {
    const labor2Hours = 'itemProps.labor2Hours';

    it('should have a translated caption', () => {
      const column = getMultiLaborColumnForTest(labor2Hours);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.labor2Hours',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getMultiLaborColumnForTest(labor2Hours);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow positive numbers to be entered, up to a maximum of 3dp', () => {
      const column = getMultiLaborColumnForTest(labor2Hours);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
        })
      );
    });

    it('should display numbers in the cell as 3dp when not editing', () => {
      const column = getMultiLaborColumnForTest(labor2Hours);
      expect(column).toEqual(
        expect.objectContaining({
          cellTemplate: 'precisionThreeCell',
        })
      );
    });
  });

  describe('Labor 3 hours', () => {
    const labor3Hours = 'itemProps.labor3Hours';

    it('should have a translated caption', () => {
      const column = getMultiLaborColumnForTest(labor3Hours);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.labor3Hours',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getMultiLaborColumnForTest(labor3Hours);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow positive numbers to be entered, up to a maximum of 3dp', () => {
      const column = getMultiLaborColumnForTest(labor3Hours);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
        })
      );
    });

    it('should display numbers in the cell as 3dp when not editing', () => {
      const column = getMultiLaborColumnForTest(labor3Hours);
      expect(column).toEqual(
        expect.objectContaining({
          cellTemplate: 'precisionThreeCell',
        })
      );
    });
  });

  describe('Neca Normal', () => {
    const necaNormal = 'itemProps.necaNormal';

    it('should have a translated caption', () => {
      const column = getMultiLaborColumnForTest(necaNormal);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.necaNormal',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getMultiLaborColumnForTest(necaNormal);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow positive numbers to be entered, up to a maximum of 3dp', () => {
      const column = getMultiLaborColumnForTest(necaNormal);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
        })
      );
    });

    it('should display numbers in the cell as 3dp when not editing', () => {
      const column = getMultiLaborColumnForTest(necaNormal);
      expect(column).toEqual(
        expect.objectContaining({
          cellTemplate: 'precisionThreeCell',
        })
      );
    });
  });

  describe('Neca Difficult', () => {
    const necaDifficult = 'itemProps.necaDifficult';

    it('should have a translated caption', () => {
      const column = getMultiLaborColumnForTest(necaDifficult);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.necaDifficult',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getMultiLaborColumnForTest(necaDifficult);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow positive numbers to be entered, up to a maximum of 3dp', () => {
      const column = getMultiLaborColumnForTest(necaDifficult);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
        })
      );
    });

    it('should display numbers in the cell as 3dp when not editing', () => {
      const column = getMultiLaborColumnForTest(necaDifficult);
      expect(column).toEqual(
        expect.objectContaining({
          cellTemplate: 'precisionThreeCell',
        })
      );
    });
  });

  describe('Neca Very Difficult', () => {
    const necaVeryDifficult = 'itemProps.necaVeryDifficult';

    it('should have a translated caption', () => {
      const column = getMultiLaborColumnForTest(necaVeryDifficult);
      expect(column).toEqual(
        expect.objectContaining({
          caption: 'itemLibrary.columns.necaVeryDifficult',
        })
      );
    });

    it('should be configured as a number column and display right aligned', () => {
      const column = getMultiLaborColumnForTest(necaVeryDifficult);
      expect(column).toEqual(
        expect.objectContaining({
          alignment: 'right',
          dataType: 'number',
        })
      );
    });

    it('should only allow positive numbers to be entered, up to a maximum of 3dp', () => {
      const column = getMultiLaborColumnForTest(necaVeryDifficult);
      expect(column).toEqual(
        expect.objectContaining({
          editorOptions: { format: '#0.000', step: 0, showClearButton: false, min: 0 },
        })
      );
    });

    it('should display numbers in the cell as 3dp when not editing', () => {
      const column = getMultiLaborColumnForTest(necaVeryDifficult);
      expect(column).toEqual(
        expect.objectContaining({
          cellTemplate: 'precisionThreeCell',
        })
      );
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
        const measureColumn = subject.getColumns(false).find((col) => col.dataField === 'itemProps.measureType');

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
        const measureColumn = subject.getColumns(false).find((col) => col.dataField === 'itemProps.measureType');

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

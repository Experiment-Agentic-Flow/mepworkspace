import { TestBed, waitForAsync } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';
import { ItemLibraryGridColumnDefinition } from './item-library-grid-column-definition';

describe('ItemLibraryGridColumnDefinition', () => {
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
  }));

  it('should create', () => {
    const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
    expect(subject).toBeTruthy();
  });

  it('should provide columns with correct data fields', () => {
    const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
    const columns = subject.getColumns();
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
    const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
    const columns = subject.getColumns();
    expect(columns.every((c) => c.allowEditing)).toBeTruthy();
  });

  describe('Description column', () => {
    it('should be the primary sort column in descending order', () => {
      const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
      const column = subject.getColumns().find((col) => col.dataField === 'description');
      expect(column).toEqual(
        expect.objectContaining({
          sortIndex: 0,
          sortOrder: 'desc'
        })
      );
    });
  });

  describe('Price column', () => {
    it('should have the correct number configuration', () => {
      const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
      const priceColumn = subject.getColumns().find((col) => col.dataField === 'itemProps.unitPrice');
      expect(priceColumn).toEqual(
        expect.objectContaining({
          alignment: 'right',
          cellTemplate: 'precisionTwoCell',
          dataType: 'number',
          editorOptions: { format: '#0.00', step: 0, showClearButton: false },
        })
      );
    });
  });

  describe('Labor column', () => {
    it('should have the correct number configuration', () => {
      const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
      const laborColumn = subject.getColumns().find((col) => col.dataField === 'itemProps.laborHours');
      expect(laborColumn).toEqual(
        expect.objectContaining({
          alignment: 'right',
          cellTemplate: 'precisionThreeCell',
          dataType: 'number',
          editorOptions: { format: '#0.000', step: 0, showClearButton: false },
        })
      );
    });
  });

  describe('MeasureType column', () => {
    describe('Lookup', () => {
      it('should be configured with measure key values', () => {
        const subject = TestBed.inject(ItemLibraryGridColumnDefinition);
        const measureColumn = subject.getColumns().find((col) => col.dataField === 'itemProps.measureType');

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
        const measureColumn = subject.getColumns().find((col) => col.dataField === 'itemProps.measureType');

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

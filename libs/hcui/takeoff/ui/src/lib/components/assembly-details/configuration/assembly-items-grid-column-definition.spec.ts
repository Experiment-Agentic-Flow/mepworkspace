import { AssemblyItemsGridDefinition } from './assembly-items-grid-column-definition';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@ngneat/transloco';

describe('AssemblyItemsGridDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [AssemblyItemsGridDefinition],
    });
  });

  describe('configure assembly items grid columns', () => {
    const cases = [
      {
        column: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          alignment: 'left',
          allowEditing: false,
          allowResizing: false,
          width: '35%',
        },
      },
      {
        column: 'sizeString',
        expected: {
          dataField: 'sizeString',
          alignment: 'left',
          allowEditing: false,
          allowResizing: false,
          width: '25%',
        },
      },
      {
        column: 'quantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          cellTemplate: 'precisionTwoCell',
          width: '20%',
        },
      },
      {
        column: 'total',
        expected: {
          dataField: 'total',
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          cellTemplate: 'precisionOneCell',
          width: '20%',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should check the definition of ${testData.column} column`, () => {
        const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

        expect(assemblyGridDefinition[testData.column].alignment).toEqual(testData.expected.alignment);
        expect(assemblyGridDefinition[testData.column].allowEditing).toEqual(testData.expected.allowEditing);
        expect(assemblyGridDefinition[testData.column].allowResizing).toEqual(testData.expected.allowResizing);
        expect(assemblyGridDefinition[testData.column].caption).toBeDefined();
        expect(assemblyGridDefinition[testData.column].dataField).toEqual(testData.expected.dataField);
        expect(assemblyGridDefinition[testData.column].width).toEqual(testData.expected.width);
      });
    });

    it('should check the cellTemplate definition for quantity column', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

      expect(assemblyGridDefinition.quantity.cellTemplate).toEqual('precisionTwoCell');
    });

    it('should check the cellTemplate definition for total column', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

      expect(assemblyGridDefinition.total.cellTemplate).toEqual('precisionOneCell');
    });
  });
});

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
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          alignment: 'left',
          allowResizing: false,
          cssClass: 'read-only-cell',
          width: '60%',
        },
      },
      {
        propertyName: 'quantity',
        expected: {
          dataField: 'quantity',
          alignment: 'right',
          allowResizing: false,
          cssClass: 'read-only-cell',
          cellTemplate: 'precisionTwoCell',
          width: '20%',
        },
      },
      {
        propertyName: 'total',
        expected: {
          dataField: 'total',
          alignment: 'right',
          allowResizing: false,
          cssClass: 'read-only-cell',
          width: '20%',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should check the definition of ${testData.propertyName} column`, () => {
        const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

        expect(assemblyGridDefinition[testData.propertyName].alignment).toEqual(testData.expected.alignment);
        expect(assemblyGridDefinition[testData.propertyName].allowResizing).toEqual(testData.expected.allowResizing);
        expect(assemblyGridDefinition[testData.propertyName].caption).toBeDefined();
        expect(assemblyGridDefinition[testData.propertyName].cssClass).toEqual(testData.expected.cssClass);
        expect(assemblyGridDefinition[testData.propertyName].dataField).toEqual(testData.expected.dataField);
        expect(assemblyGridDefinition[testData.propertyName].width).toEqual(testData.expected.width);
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

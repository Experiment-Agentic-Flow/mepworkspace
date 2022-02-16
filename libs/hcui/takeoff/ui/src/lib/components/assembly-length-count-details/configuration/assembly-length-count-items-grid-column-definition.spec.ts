import { AssemblyLengthCountItemsGridDefinition } from './assembly-length-count-items-grid-column-definition';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('AssemblyLengthCountItemsGridDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        AssemblyLengthCountItemsGridDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure assembly items grid columns', () => {
    const cases = [
      {
        column: 'itemDescription',
        expected: {
          alignment: 'left',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'itemDescription',
          width: '34%',
        },
      },
      {
        column: 'sizeString',
        expected: {
          alignment: 'left',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'sizeString',
          width: '12%',
        },
      },
      {
        column: 'base',
        expected: {
          alignment: 'left',
          allowEditing: true,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'base',
          width: '12%',
        },
      },
      {
        column: 'howMany',
        expected: {
          alignment: 'right',
          allowEditing: true,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'quantity',
          width: '15%',
          editorOptions: { format: '#0.00', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
            },
          ],
        },
      },
      {
        column: 'howOften',
        expected: {
          alignment: 'right',
          allowEditing: true,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          dataField: 'howOften',
          calculateDisplayValue: '',
          width: '15%',
          editorOptions: { format: '#0.00', step: 0 },
          validationRules: [
            {
              type: 'range',
              min: 0.0,
            },
          ],
        },
      },
      {
        column: 'total',
        expected: {
          alignment: 'right',
          allowEditing: false,
          allowResizing: false,
          allowSorting: false,
          allowReordering: false,
          cellTemplate: 'precisionOneCell',
          dataField: 'total',
          width: '12%',
        },
      },
    ];
    cases.forEach((testData) => {
      it(`should check the definition of ${testData.column} column`, () => {
        const assemblyGridDefinition = TestBed.inject(AssemblyLengthCountItemsGridDefinition);
        expect(assemblyGridDefinition[testData.column].alignment).toEqual(testData.expected.alignment);
        expect(assemblyGridDefinition[testData.column].allowEditing).toEqual(testData.expected.allowEditing);
        expect(assemblyGridDefinition[testData.column].allowResizing).toEqual(testData.expected.allowResizing);
        expect(assemblyGridDefinition[testData.column].allowSorting).toEqual(testData.expected.allowSorting);
        expect(assemblyGridDefinition[testData.column].allowReordering).toEqual(testData.expected.allowReordering);
        expect(assemblyGridDefinition[testData.column].caption).toBeDefined();
        expect(assemblyGridDefinition[testData.column].dataField).toEqual(testData.expected.dataField);
        expect(assemblyGridDefinition[testData.column].width).toEqual(testData.expected.width);
        expect(assemblyGridDefinition[testData.column].editorOptions).toEqual(testData.expected.editorOptions);
        expect(assemblyGridDefinition[testData.column].validationRules).toEqual(testData.expected.validationRules);
      });
    });

    it('should check the cellTemplate definition for howMany column', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyLengthCountItemsGridDefinition);

      expect(assemblyGridDefinition.howMany.customCellTemplate.templateName).toEqual('assemblyquantitycelltemplate');
    });

    it('should check the cellTemplate definition for total column', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyLengthCountItemsGridDefinition);

      expect(assemblyGridDefinition.total.cellTemplate).toEqual('precisionOneCell');
    });

    it('should have two decimal places for howMany column value', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyLengthCountItemsGridDefinition);

      expect(assemblyGridDefinition.howMany.customizeText({ value: 1.1234 })).toEqual('1.12');
    });

    it('should have two decimal places for howOften column value', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyLengthCountItemsGridDefinition);

      expect(assemblyGridDefinition.howOften.customizeText({ value: 1.1234 })).toEqual('1.12');
    });
  });
});

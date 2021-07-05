import { AssemblyItemsGridDefinition } from './assembly-items-grid-column-definition';
import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { AssemblyQuantityCellTemplateComponent } from '../templates/assembly-quantity-cell-template.component';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';

describe('AssemblyItemsGridDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        AssemblyItemsGridDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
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
          customCellTemplate: {
            templateName: 'assemblyquantitycelltemplate',
            component: AssemblyQuantityCellTemplateComponent,
          },
          width: '20%',
          editorOptions: { format: '#0.00', step: 0 },
          validationRules: [
            {
              min: 0.0,
            },
          ],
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

      expect(assemblyGridDefinition.quantity.customCellTemplate.templateName).toEqual('assemblyquantitycelltemplate');
    });

    it('should check the cellTemplate definition for total column', () => {
      const assemblyGridDefinition = TestBed.inject(AssemblyItemsGridDefinition);

      expect(assemblyGridDefinition.total.cellTemplate).toEqual('precisionOneCell');
    });

    it('should have two decimal places for quantity column value', () => {
      const summaryGridColumnDefinition = TestBed.inject(AssemblyItemsGridDefinition);

      expect(summaryGridColumnDefinition.quantity.customizeText({ value: 1.1234 })).toEqual('1.12');
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BomItemIdGroupingTemplateComponent } from '../templates/bom-itemId-grouping-template.component';
import { BomGridColumnDefinition } from './bom-item-grid-column-definition';

describe('BomGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        BomGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('configure bom grid columns', () => {
    const cases = [
      {
        propertyName: 'itemId',
        expected: {
          dataField: 'itemId',
          name: 'itemId',
          visible: false,
          showInColumnChooser: false,
          customGroupCellTemplate: {
            templateName: 'bomItemIdGroupTemplate',
            component: BomItemIdGroupingTemplateComponent,
          },
        },
      },
      {
        propertyName: 'manufacturerName',
        expected: {
          dataField: 'manufacturerName',
          name: 'manufacturerName',
          allowGrouping: true,
        },
      },
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          name: 'catalogNumber',
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
          name: 'itemDescription',
        },
      },
      {
        propertyName: 'commodity',
        expected: {
          dataField: 'itemType',
          name: 'itemType',
          allowGrouping: true,
        },
      },
      {
        propertyName: 'sourcePrice',
        expected: {
          dataField: 'sourcePrice',
          name: 'sourcePrice',
        },
      },
      {
        propertyName: 'priceQuantity',
        expected: {
          dataField: 'priceQuantity',
          name: 'priceQuantity',
        },
      },
      {
        propertyName: 'supplier',
        expected: {
          dataField: 'supplierName',
          name: 'supplierName',
          allowEditing: true,
          allowGrouping: true,
        },
      },
      {
        propertyName: 'supplierPrice',
        expected: {
          dataField: 'supplierPrice',
          name: 'supplierPrice',
          alignment: 'right',
          allowEditing: true,
          editorOptions: { format: '#0.00', step: 0, showClearButton: true },
          validationRules: [
            createRangeRule({
              min: 0.0,
            }),
          ],
        },
      },
      {
        propertyName: 'lastUpdated',
        expected: {
          dataField: 'lastUpdatedDate',
          name: 'lastUpdatedDate',
          dataType: 'date',
        },
      },
      {
        propertyName: 'requiredQuantity',
        expected: {
          dataField: 'requiredQuantity',
          name: 'requiredQuantity',
          alignment: 'right',
        },
      },
      {
        propertyName: 'orderedQuantity',
        expected: {
          dataField: 'orderedQuantity',
          name: 'orderedQuantity',
          alignment: 'right',
        },
      },
      {
        propertyName: 'outstandingQuantity',
        expected: {
          dataField: 'outstandingQuantity',
          name: 'outstandingQuantity',
          alignment: 'right',
        },
      },
      {
        propertyName: 'order',
        expected: {
          dataField: 'order',
          name: 'order',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => 'caption' as any;

        const definitions = TestBed.inject(BomGridColumnDefinition);

        Object.keys(testData.expected).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expected[key]);
        });
      });
    });
  });

  describe('Customize Text', () => {
    it('should have two decimal places for supplier price column value', () => {
      const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

      expect(bomGridColumnDefinition.supplierPrice.customizeText({ value: 1.1234 })).toEqual('1.12');
    });
  });
});

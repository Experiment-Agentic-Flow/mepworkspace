import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { BomItemIdGroupingTemplateComponent } from '../templates/bom-itemId-grouping-template.component';
import { BomGridColumnDefinition } from './bom-item-grid-column-definition';

describe('BomGridColumnDefinition', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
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
          allowGrouping: true,
        },
      },
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
        },
      },
      {
        propertyName: 'itemDescription',
        expected: {
          dataField: 'itemDescription',
        },
      },
      {
        propertyName: 'commodity',
        expected: {
          dataField: 'itemType',
          allowGrouping: true,
        },
      },
      {
        propertyName: 'sourcePrice',
        expected: {
          dataField: 'sourcePrice',
        },
      },
      {
        propertyName: 'priceQuantity',
        expected: {
          dataField: 'priceQuantity',
        },
      },
      {
        propertyName: 'supplier',
        expected: {
          dataField: 'supplierName',
          allowEditing: true,
          allowGrouping: true,
        },
      },
      {
        propertyName: 'supplierPrice',
        expected: {
          dataField: 'supplierPrice',
          alignment: 'right',
          allowEditing: true,
        },
      },
      {
        propertyName: 'lastUpdated',
        expected: {
          dataField: 'lastUpdatedDate',
          dataType: 'date',
        },
      },
      {
        propertyName: 'requiredQuantity',
        expected: {
          dataField: 'requiredQuantity',
          alignment: 'right',
        },
      },
      {
        propertyName: 'orderedQuantity',
        expected: {
          dataField: 'orderedQuantity',
          alignment: 'right',
        },
      },
      {
        propertyName: 'outstandingQuantity',
        expected: {
          dataField: 'outstandingQuantity',
          alignment: 'right',
        },
      },
      {
        propertyName: 'order',
        expected: {
          dataField: 'order',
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
});

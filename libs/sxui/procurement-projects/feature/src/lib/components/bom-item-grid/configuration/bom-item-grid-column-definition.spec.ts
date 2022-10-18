import { TestBed } from '@angular/core/testing';
import { createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { BomLineModel } from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { BomComponentIdGroupingTemplateComponent } from '../templates/bom-componentid-grouping-template.component';
import { OrderNotificationCellTemplateComponent } from '../templates/order-notification-cell-template.component';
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

  describe('configure BOM grid columns', () => {
    const cases = [
      {
        propertyName: 'componentId',
        expected: {
          dataField: 'componentId',
          name: 'componentId',
          visible: false,
          showInColumnChooser: false,
          customGroupCellTemplate: {
            templateName: 'bomComponentIdGroupTemplate',
            component: BomComponentIdGroupingTemplateComponent,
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
        propertyName: 'description',
        expected: {
          dataField: 'description',
          name: 'description',
        },
      },
      {
        propertyName: 'commodity',
        expected: {
          dataField: 'productType',
          name: 'productType',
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
          dataField: 'orders',
          name: 'order',
          customCellTemplate: {
            templateName: 'orderNotificationCellTemplate',
            component: OrderNotificationCellTemplateComponent,
          },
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

  describe('Ordered Quantity', () => {
    it('should sum of each order line quantity in each bom line', () => {
      const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

      expect(
        bomGridColumnDefinition.orderedQuantity.calculateCellValue({
          orders: [{ quantity: 1 }, { quantity: 2 }],
        } as BomLineModel)
      ).toEqual(3);
    });

    it('should return zero if no order line associated with bom line', () => {
      const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

      expect(bomGridColumnDefinition.orderedQuantity.calculateCellValue({} as BomLineModel)).toEqual(0);
    });
  });

  describe('Outstanding Quantity', () => {
    it('should show outstanding quantity of bomline based required and ordered quantity', () => {
      const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

      expect(
        bomGridColumnDefinition.outstandingQuantity.calculateCellValue({
          requiredQuantity: 8,
          orders: [{ quantity: 1 }, { quantity: 2 }],
        } as BomLineModel)
      ).toEqual(5);
    });

    it('should show zero on outstanding quantity if ordered quantity more than required quantity', () => {
      const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

      expect(
        bomGridColumnDefinition.outstandingQuantity.calculateCellValue({
          requiredQuantity: 2,
          orders: [{ quantity: 1 }, { quantity: 2 }],
        } as BomLineModel)
      ).toEqual(0);
    });
  });
});

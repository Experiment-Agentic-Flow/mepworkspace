import { TestBed } from '@angular/core/testing';
import { createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@jsverse/transloco-locale';
import { MockService } from 'ng-mocks';
import { BomOrderCalculationService } from '../../../services/bom-order-calculation.service';
import { BomComponentIdGroupingTemplateComponent } from '../templates/bom-componentid-grouping/bom-componentid-grouping-template.component';
import { BomSupplierGroupingTemplateComponent } from '../templates/bom-supplier-grouping-template.component';
import { QuoteAndOrderNotificationCellTemplateComponent } from '../templates/quote-and-order-notification-cell-template.component';
import { BomGridColumnDefinition } from './bom-item-grid-column-definition';
import { OrderLineModel } from '@hcworkspace/sxui/procurement-projects/model';

describe('BomGridColumnDefinition', () => {
  beforeEach(() => {
    const bomOrderCalculationServiceStub = MockService(BomOrderCalculationService, {
      calculateOrderedQuantity() {
        return 0;
      },
      calculateOutstandingQuantity() {
        return 0;
      },
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
        TranslocoLocaleModule,
      ],
      providers: [
        BomGridColumnDefinition,
        { provide: BomOrderCalculationService, useFactory: () => bomOrderCalculationServiceStub },
        provideTranslocoLocale(),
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
          allowFiltering: true,
        },
      },
      {
        propertyName: 'catalogNumber',
        expected: {
          dataField: 'catalogNumber',
          name: 'catalogNumber',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'description',
        expected: {
          dataField: 'description',
          name: 'description',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'costCode',
        expected: {
          dataField: 'costCode',
          name: 'costCode',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'commodity',
        expected: {
          dataField: 'productType',
          name: 'productType',
          allowGrouping: true,
          allowFiltering: true,
        },
      },
      {
        propertyName: 'sourcePrice',
        expected: {
          dataField: 'sourcePrice',
          name: 'sourcePrice',
          alignment: 'right',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'priceQuantity',
        expected: {
          dataField: 'priceQuantity',
          name: 'priceQuantity',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'supplier',
        expected: {
          dataField: 'supplierName',
          name: 'supplierName',
          allowEditing: false,
          allowGrouping: true,
          allowFiltering: true,
          customGroupCellTemplate: {
            templateName: 'customBomGroupCellTemplate',
            component: BomSupplierGroupingTemplateComponent,
          },
        },
      },
      {
        propertyName: 'supplierPrice',
        expected: {
          dataField: 'supplierPrice',
          name: 'supplierPrice',
          alignment: 'right',
          allowEditing: false,
          allowFiltering: true,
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
          allowFiltering: true,
        },
      },
      {
        propertyName: 'requiredQuantity',
        expected: {
          dataField: 'requiredQuantity',
          name: 'requiredQuantity',
          alignment: 'right',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'orderedQuantity',
        expected: {
          dataField: 'orderedQuantity',
          name: 'orderedQuantity',
          alignment: 'right',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'outstandingQuantity',
        expected: {
          dataField: 'outstandingQuantity',
          name: 'outstandingQuantity',
          alignment: 'right',
          allowFiltering: true,
        },
      },
      {
        propertyName: 'order',
        expected: {
          dataField: 'orders',
          name: 'order',
          customCellTemplate: {
            templateName: 'quoteAndOrderNotificationCellTemplate',
            component: QuoteAndOrderNotificationCellTemplateComponent,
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

  describe('Calculate Display Value', () => {
    [
      {
        supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397',
        supplierName: 'valid-supplier-name',
        expectedDisplayValue: 'valid-supplier-name',
        expectedCellValue: 'valid-supplier-name',
      },
      {
        supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397',
        supplierName: '',
        expectedDisplayValue: null,
        expectedCellValue: '',
      },
      {
        supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397',
        supplierName: ' ',
        expectedDisplayValue: null,
        expectedCellValue: ' ',
      },
      {
        supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397',
        supplierName: null,
        expectedDisplayValue: null,
        expectedCellValue: null,
      },
      {
        supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397',
        supplierName: undefined,
        expectedDisplayValue: null,
        expectedCellValue: undefined,
      },
      { supplierId: null, supplierName: 'valid-name', expectedDisplayValue: null, expectedCellValue: null },
    ].forEach((testData) => {
      it('should calculate supplier column display value', () => {
        const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

        expect(
          bomGridColumnDefinition.calculateSupplierNameValue({
            supplierId: testData.supplierId,
            supplierName: testData.supplierName,
          })
        ).toEqual(testData.expectedDisplayValue);
      });

      it('should calculate supplier cell value', () => {
        const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

        expect(
          bomGridColumnDefinition.calculateSupplierNameCellValue({
            supplierId: testData.supplierId,
            supplierName: testData.supplierName,
          })
        ).toEqual(testData.expectedCellValue);
      });
    });
  });

  describe('Ordered Quantity', () => {
    it('should sum of each order line quantity in each bom line', () => {
      const orders = [{ quantity: 1 }, { quantity: 2 }] as OrderLineModel[];
      const rowData = {
        orders: orders,
      };

      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      spyOn(bomOrderCalculationService, 'calculateOrderedQuantity').withArgs(orders).and.returnValue(3);

      const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

      expect(bomGridColumnDefinition.orderedQuantity.calculateCellValue(rowData)).toEqual(3);
    });
  });

  describe('Outstanding Quantity', () => {
    it('should show outstanding quantity of bomline based required and ordered quantity', () => {
      const requiredQuantity = 20;
      const orders = [{ quantity: 3 }, { quantity: 7 }] as OrderLineModel[];
      const rowData = {
        requiredQuantity: requiredQuantity,
        orders: orders,
      };

      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);

      spyOn(bomOrderCalculationService, 'calculateOutstandingQuantity')
        .withArgs(requiredQuantity, orders)
        .and.returnValue(10);

      const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

      expect(bomGridColumnDefinition.outstandingQuantity.calculateCellValue(rowData)).toEqual(10);
    });
  });
});

import { TestBed } from '@angular/core/testing';
import { createRangeRule } from '@hcworkspace/shared/user-interface/mep-grid';
import { BomLineModel } from '@hcworkspace/sxui/procurement-projects/model';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { MockService } from 'ng-mocks';
import { BomOrderCalculationService } from '../../../services/bom-order-calculation.service';
import { BomComponentIdGroupingTemplateComponent } from '../templates/bom-componentid-grouping-template.component';
import { BomSupplierGroupingTemplateComponent } from '../templates/bom-supplier-grouping-template.component';
import { OrderNotificationCellTemplateComponent } from '../templates/order-notification-cell-template.component';
import { BomGridColumnDefinition } from './bom-item-grid-column-definition';

describe('BomGridColumnDefinition', () => {
  beforeEach(() => {
    const bomOrderCalculationServiceStub = MockService(BomOrderCalculationService, {
      calculateOrderedQuantity(bomLine: BomLineModel) {
        return 0;
      },
      calculateOutstandingQuantity(bomLine: BomLineModel) {
        return 0;
      },
    });

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.forRoot()],
      providers: [
        BomGridColumnDefinition,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: BomOrderCalculationService, useFactory: () => bomOrderCalculationServiceStub },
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
          allowEditing: false,
          allowGrouping: true,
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

  describe('Calculate Display Value', () => {
    [
      { supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397' , supplierName: 'valid-supplier-name', expectedDisplayValue: 'valid-supplier-name' },
      { supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397' ,supplierName: '', expectedDisplayValue: null },
      { supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397' ,supplierName: ' ', expectedDisplayValue: null },
      { supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397' ,supplierName: null, expectedDisplayValue: null },
      { supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397' ,supplierName: undefined, expectedDisplayValue: null },
      { supplierId: null ,supplierName: "valid-name", expectedDisplayValue: null },
    ].forEach((testData) => {
      it('should calculate supplier column display value', () => {
        const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

        expect(bomGridColumnDefinition.calculateSupplierNameValue({ supplierId: testData.supplierId, supplierName: testData.supplierName })).toEqual(
          testData.expectedDisplayValue
        );
      });
    });
  });

  describe('Calculate Supplier Cell Value', () => {
    [
      { supplierId: '9b30a0d8-ec4c-46c0-85e1-15c3d82b9397' ,supplierName: "name", expectedDisplayValue: "name" },
      { supplierId: null ,supplierName: "name", expectedDisplayValue: null },
    ].forEach((testData) => {

      it('should calculate supplier cell value', () => {
        const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

        expect(bomGridColumnDefinition.calculateSupplierNameCellValue({ supplierId: testData.supplierId, supplierName: testData.supplierName })).toEqual(
          testData.expectedDisplayValue
        );
      });
    });
  });

  describe('Ordered Quantity', () => {
    it('should sum of each order line quantity in each bom line', () => {
      const bomLine = {
        requiredQuantity: 8,
        orders: [{ quantity: 1 }, { quantity: 2 }],
      } as BomLineModel;
      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      spyOn(bomOrderCalculationService, 'calculateOrderedQuantity').withArgs(bomLine).and.returnValue(3);

      const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

      expect(bomGridColumnDefinition.orderedQuantity.calculateCellValue(bomLine)).toEqual(3);
    });
  });

  describe('Outstanding Quantity', () => {
    it('should show outstanding quantity of bomline based required and ordered quantity', () => {
      const bomLine = {
        requiredQuantity: 20,
        orders: [{ quantity: 3 }, { quantity: 7 }],
      } as BomLineModel;
      const bomOrderCalculationService = TestBed.inject(BomOrderCalculationService);
      spyOn(bomOrderCalculationService, 'calculateOutstandingQuantity').withArgs(bomLine).and.returnValue(10);

      const bomGridColumnDefinition = TestBed.inject(BomGridColumnDefinition);

      expect(bomGridColumnDefinition.outstandingQuantity.calculateCellValue(bomLine)).toEqual(10);
    });
  });
});

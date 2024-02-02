import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { OrderItemsGridColumnDefinitions } from './order-items-grid-column-definition';

describe('OrderItemsGridColumnDefinitions', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
        TranslocoLocaleModule
      ],
      providers: [
        OrderItemsGridColumnDefinitions,
        provideTranslocoLocale(),
      ],
    });
  });

  describe('order grid columns', () => {
    const cases = [
      {
        propertyName: 'id',
        expect: {
          dataField: 'id',
          name: 'id',
          visible: false,
          showInColumnChooser: false,
        },
      },
      {
        propertyName: 'componentName',
        expect: {
          dataField: 'componentName',
          name: 'componentName',
        },
      },
      {
        propertyName: 'size',
        expect: {
          dataField: 'size',
          name: 'size',
        },
      },
      {
        propertyName: 'costCode',
        expect: {
          dataField: 'costCode',
          name: 'costCode',
        },
      },
      {
        propertyName: 'totalPrice',
        expect: {
          dataField: 'requestPricing.totalPrice',
          alignment: 'right',
          name: 'totalPrice',
        },
      },
      {
        propertyName: 'supplierPrice',
        expect: {
          dataField: 'responsePricing.totalPrice',
          alignment: 'right',
          name: 'supplierPrice',
          visible: false,
        },
      },
      {
        propertyName: 'quantity',
        expect: {
          dataField: 'requestPricing.quantity',
          alignment: 'right',
          name: 'quantity',
          dataType: 'number',
        },
      },
      {
        propertyName: 'supplierQuantity',
        expect: {
          dataField: 'responsePricing.quantity',
          alignment: 'right',
          name: 'supplierQuantity',
          visible: false,
        },
      },
      {
        propertyName: 'resolution',
        expect: {
          dataField: 'resolution',
          name: 'resolution',
          visible: false,
        },
      },
      {
        propertyName: 'uomQuantity',
        expect: {
          dataField: 'responsePricing.uomQuantity',
          name: 'uomQuantity',
          alignmentl: 'right',
          dataType: 'number',
        }
      },
      {
        propertyName: 'unitPrice',
        expect: {
          dataField: 'requestPricing.unitPrice',
          alignment: 'right',
          name: 'unitPrice',
          dataType: 'number',
        }
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = () => 'caption' as any;

        const definitions = TestBed.inject(OrderItemsGridColumnDefinitions);

        Object.keys(testData.expect).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expect[key]);
        });
      });
    });
  });

  it('should have two decimal places for quantity column value', () => {
    const orderItemsGridColumnDefinitions = TestBed.inject(OrderItemsGridColumnDefinitions);

    expect(orderItemsGridColumnDefinitions.quantity.customizeText({ value: 1.1234 })).toEqual('1.12');
  });

  it('should have two decimal places for supplier quantity column value', () => {
    const orderItemsGridColumnDefinitions = TestBed.inject(OrderItemsGridColumnDefinitions);

    expect(orderItemsGridColumnDefinitions.supplierQuantity.customizeText({ value: 1.1234 })).toEqual('1.12');
  });

  it('should have two decimal places for supplier price column value', () => {
    const orderItemsGridColumnDefinitions = TestBed.inject(OrderItemsGridColumnDefinitions);

    expect(orderItemsGridColumnDefinitions.supplierPrice.customizeText({ value: 1.1234 })).toEqual('1.12');
  });

  it('should have two decimal places for total cost column value', () => {
    const orderItemsGridColumnDefinitions = TestBed.inject(OrderItemsGridColumnDefinitions);

    expect(orderItemsGridColumnDefinitions.totalPrice.customizeText({ value: 1000.1234 })).toEqual('1,000.12');
  });

  it('should have two decimal places for unit price column value', () => {
    const orderItemsGridColumnDefinitions = TestBed.inject(OrderItemsGridColumnDefinitions);

    expect(orderItemsGridColumnDefinitions.unitPrice.customizeText({ value: 1000.1234 })).toEqual('1,000.12');
  })
});

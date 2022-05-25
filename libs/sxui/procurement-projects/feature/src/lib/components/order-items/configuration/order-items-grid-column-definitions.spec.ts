import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { OrderItemsGridColumnDefinitions } from './order-items-grid-column-definitions';

describe('OrderItemsGridColumnDefinitions', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        OrderItemsGridColumnDefinitions,
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
      ],
    });
  });

  describe('order grid columns', () => {
    const cases = [
      {
        propertyName: 'orderItemId',
        expect: {
          dataField: 'orderItemId',
          name: 'orderItemId',
          visible: false,
          showInColumnChooser: false,
        },
      },
      {
        propertyName: 'orderItemDescription',
        expect: {
          dataField: 'orderItemDescription',
          name: 'orderItemDescription',
        },
      },
      {
        propertyName: 'orderItemSize',
        expect: {
          dataField: 'orderItemSize',
          name: 'orderItemSize',
        },
      },
      {
        propertyName: 'orderItemPrice',
        expect: {
          dataField: 'orderItemPrice',
          name: 'orderItemPrice',
        },
      },
      {
        propertyName: 'orderItemQty',
        expect: {
          dataField: 'orderItemQty',
          alignment: 'right',
          name: 'orderItemQty',
          dataType: 'number',
        },
      },
    ];

    cases.forEach((testData) => {
      it(`should provide the ${testData.propertyName} column`, () => {
        const transloco = TestBed.inject(TranslocoService);
        transloco.translate = <T>() => 'caption' as any;

        const definitions = TestBed.inject(OrderItemsGridColumnDefinitions);

        Object.keys(testData.expect).forEach((key) => {
          expect(definitions[testData.propertyName][key]).toEqual(testData.expect[key]);
        });
      });
    });
  });
});

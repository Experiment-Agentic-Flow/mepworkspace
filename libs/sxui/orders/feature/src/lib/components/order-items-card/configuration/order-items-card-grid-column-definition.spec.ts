import { TestBed } from '@angular/core/testing';
import { TranslocoService, TranslocoTestingModule } from '@ngneat/transloco';
import { TranslocoLocaleModule, provideTranslocoLocale } from '@ngneat/transloco-locale';
import { OrderItemsCardGridColumnDefinitions } from './order-items-card-grid-column-definition';

describe('OrderItemsCardGridColumnDefinitions', () => {

    let orderItemsGridColumnDefinitions: OrderItemsCardGridColumnDefinitions;

    beforeEach(() => {
        TestBed.configureTestingModule({
            imports: [
                TranslocoTestingModule.forRoot({
                    langs: {en: {}},
                    translocoConfig: {
                        availableLangs: ['en'],
                        defaultLang: 'en',
                    }
                }),
                TranslocoLocaleModule
            ],
            providers: [
                OrderItemsCardGridColumnDefinitions,
                provideTranslocoLocale(),
            ],
        });

        orderItemsGridColumnDefinitions = TestBed.inject(OrderItemsCardGridColumnDefinitions)
    });

    describe('order grid columns', () => {
        const cases = [
            {
                propertyName: 'manufacturerName',
                expect: {
                    dataField: 'manufacturerName',
                    name: 'manufacturerName',
                },
            },
            {
                propertyName: 'partNumber',
                expect: {
                    dataField: 'partNumber',
                    name: 'partNumber',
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
                propertyName: 'quantity',
                expect: {
                    dataField: 'requestPricing.quantity',
                    alignment: 'right',
                    name: 'quantity',
                    dataType: 'number',
                },
            },
            {
                propertyName: 'uomQuantity',
                expect: {
                    dataField: 'requestPricing.uomQuantity',
                    name: 'uomQuantity',
                    alignment: 'right',
                }
            },
            {
                propertyName: 'unitPrice',
                expect: {
                    dataField: 'requestPricing.unitPrice',
                    alignment: 'right',
                    name: 'unitPrice',
                }
            },
            {
                propertyName: 'totalPrice',
                expect: {
                    dataField: 'requestPricing.totalPrice',
                    alignment: 'right',
                    name: 'totalPrice',
                },
            }
        ];

        cases.forEach((testData) => {
            it(`should provide the ${testData.propertyName} column`, () => {
                const transloco = TestBed.inject(TranslocoService);
                transloco.translate = () => 'caption' as any;

                const definitions = TestBed.inject(OrderItemsCardGridColumnDefinitions);

                Object.keys(testData.expect).forEach((key) => {
                    expect(definitions[testData.propertyName][key]).toEqual(testData.expect[key]);
                });
            });
        });
    });

    it('should have two decimal places for quantity column value', () => {
        expect(orderItemsGridColumnDefinitions.quantity.customizeText({value: 1.1234})).toEqual('1.12');
    });

    it('should have two decimal places for supplier quantity column value', () => {
        expect(orderItemsGridColumnDefinitions.quantity.customizeText({value: 1.1234})).toEqual('1.12');
    });

    it('should have two decimal places for supplier price column value', () => {
        expect(orderItemsGridColumnDefinitions.unitPrice.customizeText({value: 1.1234})).toEqual('1.12');
    });

    it('should have two decimal places for total cost column value', () => {
        expect(orderItemsGridColumnDefinitions.totalPrice.customizeText({value: 1000.1234})).toEqual('1,000.12');
    });

    it('should have two decimal places for unit price column value', () => {
        expect(orderItemsGridColumnDefinitions.unitPrice.customizeText({value: 1000.1234})).toEqual('1,000.12');
    })
});

import { TestBed } from '@angular/core/testing';
import { MockService } from 'ng-mocks';
import { OrderItemsCardGridConfig } from './order-items-card-grid.config';
import { OrderItemsCardGridColumnDefinitions } from './order-items-card-grid-column-definition';
import { TranslocoTestingModule } from "@jsverse/transloco";
import { provideTranslocoLocale, TranslocoLocaleModule } from "@jsverse/transloco-locale";

describe('OrderItemsCardGridConfig', () => {
    beforeEach(() => {
        const columnDefinitions = MockService(OrderItemsCardGridColumnDefinitions, {
            manufacturerName: {
                dataField: 'manufacturerName',
            },
            partNumber: {
                dataField: 'partNumber',
            },
            componentName: {
                dataField: 'componentName',
            },
            size: {
                dataField: 'size',
            },
            costCode: {
                dataField: 'costCode',
            },
            quantity: {
                dataField: 'quantity',
            },
            uomQuantity: {
                dataField: 'uomQuantity',
            },
            unitPrice: {
                dataField: 'unitPrice',
            },
            totalPrice: {
                dataField: 'totalPrice',
            }
        });

        TestBed.configureTestingModule({
            imports: [
                TranslocoTestingModule.forRoot({
                    langs: {en: {}},
                    translocoConfig: {
                        availableLangs: ['en'],
                        defaultLang: 'en',
                    }
                }),
                TranslocoLocaleModule,
            ],
            providers: [
                OrderItemsCardGridConfig,
                {provide: OrderItemsCardGridColumnDefinitions, useFactory: () => columnDefinitions},
                provideTranslocoLocale(),
            ],
        });
    });

    it('should provide right columns to the bom grid', () => {
        const dataFields = [
            'manufacturerName',
            'partNumber',
            'componentName',
            'size',
            'costCode',
            'quantity',
            'uomQuantity',
            'unitPrice',
            'totalPrice'
        ];
        const config = TestBed.inject(OrderItemsCardGridConfig);
        const options = config.getGridOptions();

        expect(options.columns.length).toEqual(dataFields.length);
        dataFields.forEach((dataField, index) => {
            expect(options.columns[index].dataField).toEqual(dataField);
        });
    });

    it('should customizeText for totalItems', () => {
        const config = TestBed.inject(OrderItemsCardGridConfig);
        const options = config.getGridOptions();
        expect(options.summary.totalItems[0].customizeText({value: 1214.13})).toEqual('1,214.13');
    });
});

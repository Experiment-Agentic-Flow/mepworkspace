import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EMPTY, of } from 'rxjs';
import { TypicalItemsGridConfig } from './typical-items-grid-config';
import { TypicalItemsGridColumnDefinition } from './typical-items-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';
import { Catalog, CatalogTranslated } from '@hcworkspace/data-models/estimate-models';

describe('TypicalItemsGridConfig', () => {
  beforeEach(() => {
    const columnDefinitionsStub = {
      catalogNumber: { dataField: 'catalogNumber', name: 'catalogNumber' },
      itemDescription: { dataField: 'itemDescription', name: 'itemDescription' },
      size: { dataField: 'sizeString', name: 'sizeString' },
      installationType: { dataField: 'installationType', name: 'installationType' },
      manufacturer: { dataField: 'manufacturer', name: 'manufacturer' },
      material: { dataField: 'material', name: 'material' },
      color: { dataField: 'color', name: 'color' },
      finish: { dataField: 'finish', name: 'finish' },
      wbsColumns: [
        { dataField: 'wbs-extended-1', name: 'wbs-extended-1' },
        { dataField: 'wbs-extended-2', name: 'wbs-extended-2' },
      ],
      drawing: { dataField: 'drawingId', name: 'drawingId' },
      quantityCountLength: { dataField: undefined, name: 'countlength' },
      quantity: { dataField: 'quantity', name: 'quantity' },
      attachments: { dataField: 'attachments', name: 'attachments' },
      price: { dataField: 'unitPrice', name: 'unitPrice' },
      discountMultiplier: { dataField: 'discountMultiplier', name: 'discountMultiplier' },
      netPrice: { dataField: 'netPrice', name: 'netPrice' },
      labor: { dataField: 'labor', name: 'labor' },
      priceUnit: { dataField: 'priceQuantity', name: 'priceQuantity' },
      laborUnit: { dataField: 'laborQuantity', name: 'laborQuantity' },
      totalPrice: { dataField: 'priceTotal', name: 'priceTotal' },
      totalLabor: { dataField: 'laborTotal', name: 'laborTotal' },
      origin: { dataField: 'origin', name: 'origin' },
      source: { dataField: 'catalog', name: 'catalog' },
    };

    const hcuiEstimatesApiStub = {
      currencySymbol$: EMPTY,
    };

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
            defaultLang: 'en',
          },
        }),
      ],
      providers: [
        TypicalItemsGridConfig,
        { provide: TypicalItemsGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimatesApiStub },
      ],
    });
  });

  it('should provide the options when getGridOptions is called', () => {
    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.currencySymbol$ = of('$');

    const config = TestBed.inject(TypicalItemsGridConfig);
    config.getGridOptions();

    expect(config.options.currencySymbol).toEqual('$');
  });

  it('should provide the right columns to TypicalItemsGrid grid', () => {
    const columnNames = [
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'installationType',
      'manufacturer',
      'material',
      'color',
      'finish',
      'wbs-extended-1',
      'wbs-extended-2',
      'drawingId',
      'countlength',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'labor',
      'priceQuantity',
      'laborQuantity',
      'priceTotal',
      'laborTotal',
      'origin',
      'catalog',
    ];

    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.currencySymbol$ = of('$');

    const config = TestBed.inject(TypicalItemsGridConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].name).toEqual(name);
    });
  });
});

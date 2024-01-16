import { TestBed } from '@angular/core/testing';
import { PriceFileProcessingListGridColumnDefinition } from './price-file-processing-list-grid-column-definition';
import { MockService } from 'ng-mocks';
import { PriceFileProcessingListGridConfig } from './price-file-processing-list-grid-config';
import { TranslocoTestingModule } from '@ngneat/transloco';
describe('PriceFileProcessingListGridConfig', () => {
  beforeEach(() => {
    const priceFileProcessingListGridColumnDefinition = MockService(PriceFileProcessingListGridColumnDefinition, {
      dateProcessed: {
        dataField: 'dateProcessed',
      },
      distributorBranch: {
        dataField: 'distributorBranch',
      },
      fileName: {
        dataField: 'fileName',
      },
      source: {
        dataField: 'source',
      },
      totalItems: {
        dataField: 'totalItems',
      },
      processedItems: {
        dataField: 'processedItems',
      },
      status: {
        dataField: 'status',
      },
      action: {
        dataField: 'hasPriceAlerts',
      },
    });

    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { en: {} },
          translocoConfig: {
            availableLangs: ['en'],
             defaultLang: 'en',
          }
        }),
      ],
      providers: [
        PriceFileProcessingListGridConfig,
        {
          provide: PriceFileProcessingListGridColumnDefinition,
          useFactory: () => priceFileProcessingListGridColumnDefinition,
        },
      ],
    });
  });

  it('should provide right columns to the price file processing list grid and right setup for pagination', () => {
    const dataFields = [
      'dateProcessed',
      'distributorBranch',
      'fileName',
      'source',
      'totalItems',
      'processedItems',
      'status',
      'hasPriceAlerts',
    ];
    const allowedPageSizes: number[] = [25, 50, 100];

    const config = TestBed.inject(PriceFileProcessingListGridConfig);
    const options = config.getGridOptions();

    expect(options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(options.columns[index].dataField).toEqual(dataField);
    });

    expect(options.paging.enabled).toEqual(true);
    expect(options.paging.pageIndex).toEqual(0);
    expect(options.paging.pageSize).toEqual(allowedPageSizes[0]);

    expect(options.pager.allowedPageSizes).toEqual(allowedPageSizes);
    expect(options.pager.showPageSizeSelector).toEqual(true);
    expect(options.pager.visible).toEqual(true);
  });
});

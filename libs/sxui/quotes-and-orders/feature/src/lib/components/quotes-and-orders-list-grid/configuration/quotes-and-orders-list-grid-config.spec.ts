import { TestBed } from '@angular/core/testing';
import { QuotesAndOrdersListGridColumnDefinition } from './quotes-and-orders-list-grid-column-definition';
import { MockService } from 'ng-mocks';
import { QuotesAndOrdersListGridConfig } from './quotes-and-orders-list-grid-config';
import { TranslocoTestingModule } from '@ngneat/transloco';
describe('QuotesAndOrdersListGridConfig', () => {
  beforeEach(() => {
    const quotesAndOrdersListGridColumnDefinition = MockService(QuotesAndOrdersListGridColumnDefinition, {
      requestId: {
        dataField: 'requestId',
      },
      requestType: {
        dataField: 'requestType',
      },
      distributorBranch: {
        dataField: 'distributorBranch',
      },
      contractor: {
        dataField: 'contractor',
      },
      needByDate: {
        dataField: 'needByDate',
      },
      shipTo: {
        dataField: 'shipTo',
      },
      lineCount: {
        dataField: 'lineCount',
      },
      totalCost: {
        dataField: 'totalCost',
      },
      submittedOn: {
        dataField: 'submittedOn',
      },
      submittedBy: {
        dataField: 'submittedBy',
      },
      status: {
        dataField: 'status',
      },
      action: {
        dataField: 'action',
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
        QuotesAndOrdersListGridConfig,
        { provide: QuotesAndOrdersListGridColumnDefinition, useFactory: () => quotesAndOrdersListGridColumnDefinition },
      ],
    });
  });

  it('should provide right columns to the quotes and orders list grid and right setup for pagination', () => {
    const dataFields = [
      'requestId',
      'requestType',
      'distributorBranch',
      'contractor',
      'needByDate',
      'shipTo',
      'lineCount',
      'totalCost',
      'submittedOn',
      'submittedBy',
      'status',
      'action',
    ];
    const allowedPageSizes: number[] = [25, 50, 100];

    const config = TestBed.inject(QuotesAndOrdersListGridConfig);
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
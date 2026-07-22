import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { EMPTY, of, ReplaySubject } from 'rxjs';
import { EstimateCloseoutQuotesGridConfig } from './estimate-closeout-quotes-grid-config';
import { EstimateCloseoutQuotesGridColumnDefinition } from './estimate-closeout-quotes-grid-column-definition';
import { HcuiEstimatesApi } from '@hcworkspace/hcui/estimates/api';

describe('EstimateCloseoutQuotesGridConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const columnDefinitionsStub = {
      description: { dataField: 'description' },
      supplier: { dataField: 'supplier' },
      cost: { dataField: 'cost' },
      costAdjPercent: { dataField: 'costAdjPercent' },
      costAdjAmount: { dataField: 'costAdjAmount' },
      netCost: { dataField: 'netCost' },
      tax: { dataField: 'tax' },
      overhead: { dataField: 'overhead' },
      markup: { dataField: 'markup' },
      total: { dataField: 'total' },
      createdDate: { dataField: 'createdDate' },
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
        EstimateCloseoutQuotesGridConfig,
        { provide: EstimateCloseoutQuotesGridColumnDefinition, useFactory: () => columnDefinitionsStub },
        { provide: HcuiEstimatesApi, useFactory: () => hcuiEstimatesApiStub },
      ],
    });
  });

  it('should provide the right columns to TakeoffAuditTrailAssemblyDetail grid', () => {
    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.currencySymbol$ = of('$');
    const columnNames = [
      'createdDate',
      'description',
      'supplier',
      'cost',
      'costAdjPercent',
      'costAdjAmount',
      'netCost',
      'tax',
      'overhead',
      'markup',
      'total',
    ];

    const config = TestBed.inject(EstimateCloseoutQuotesGridConfig);

    expect(config.options.columns.length).toEqual(columnNames.length);
    columnNames.forEach((name, index) => {
      expect(config.options.columns[index].dataField).toEqual(name);
    });
  });

  it('should set the currency on the grid options', () => {
    const hcuiEstimatesApi = TestBed.inject(HcuiEstimatesApi);
    hcuiEstimatesApi.currencySymbol$ = of('$');

    const config = TestBed.inject(EstimateCloseoutQuotesGridConfig);

    expect(config.options.currencySymbol).toEqual('$');
  });
});

import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { SummaryGridUkConfig } from './summary-grid-uk.config';

describe('SummaryGridUkConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
      userId$: userIdSubject.asObservable(),
      isFeatureWbs$: of(false)
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule, TranslocoLocaleModule.init()],
      providers: [
        SummaryGridUkConfig,
        SummaryGridColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ]
    });

  });

  it('should provide currency to summary grid for UK', () => {
    currencySymbolSubject.next('£');

    const config = TestBed.inject(SummaryGridUkConfig);
    const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);

    expect(config.options.currencySymbol).toEqual('£');
    expect(summaryGridColumnDefinition.currencySymbol).toEqual('£');
  });

  it('should provide the right columns to summary grid for UK', () => {
    const dataFields = [
      'itemId',
      'itemType',
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'manufacturer',
      'supplier',
      'quotes',
      'quantity',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'labor',
      'priceLaborUnitDisplayValue',
      'priceTotal',
      'laborTotal',
      'workBreakdown1',
      'drawingName'
    ];
    const config = TestBed.inject(SummaryGridUkConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide a storage key for saving grid state that is unique to the user and summary grid', () => {
    userIdSubject.next('user-id-1');

    const config = TestBed.inject(SummaryGridUkConfig);
    expect(config.options.stateStoring.storageKey).toEqual('summary-grid-user-state-user-id-1');
  });
});

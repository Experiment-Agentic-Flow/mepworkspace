import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { SummaryGridNaMechanicalConfig } from './summary-grid-na-mechanical.config';

describe('SummaryGridNaMechanicalConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    const translocoServiceStub = {
      translate() { }
    };
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
      userId$: userIdSubject.asObservable()
    };
    TestBed.configureTestingModule({
      providers: [
        SummaryGridNaMechanicalConfig,
        SummaryGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    });
  });

  it('should provide currency to summary grid for NA Electrical', () => {
    currencySymbolSubject.next('$m');

    const config = TestBed.inject(SummaryGridNaMechanicalConfig);
    const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);

    expect(config.options.currencySymbol).toEqual('$m');
    expect(summaryGridColumnDefinition.currencySymbol).toEqual('$m');
  });

  it('should provide the right columns to summary grid for NA Electrical', () => {
    const dataFields = [
      'itemType',
      'catalogNumber',
      'itemDescription',
      'sizeString',
      'manufacturer',
      'supplier',
      'quoteRequest',
      'quantity',
      'unitPrice',
      'discountMultiplier',
      'netPrice',
      'labor',
      'priceLaborUnitDisplayValue',
      'priceTotal',
      'laborTotal',
    ];
    const config = TestBed.inject(SummaryGridNaMechanicalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide a storage key for saving grid state that is unique to the user and summary grid', () => {
    userIdSubject.next('user-id-1');

    const config = TestBed.inject(SummaryGridNaMechanicalConfig);
    expect(config.options.stateStoring.storageKey).toEqual('summary-grid-user-state-user-id-1');
  });
});

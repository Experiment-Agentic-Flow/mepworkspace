import { TestBed } from '@angular/core/testing';
import { TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';
import { TranslocoLocaleModule } from '@ngneat/transloco-locale';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { SummaryGridColumnDefinition } from './summary-grid-column-definition';
import { SummaryGridNaElectricalConfig } from './summary-grid-na-electrical.config';

describe('SummaryGridNaElectricalConfig', () => {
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
        SummaryGridNaElectricalConfig,
        SummaryGridColumnDefinition,
        { provide: StateService, useFactory: () => stateServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } }
      ],
    });
  });

  it('should provide currency to summary grid for NA Electrical', () => {
    currencySymbolSubject.next('$e');

    const config = TestBed.inject(SummaryGridNaElectricalConfig);
    const summaryGridColumnDefinition = TestBed.inject(SummaryGridColumnDefinition);

    expect(config.options.currencySymbol).toEqual('$e');
    expect(summaryGridColumnDefinition.currencySymbol).toEqual('$e');
  });

  it('should provide the right columns to summary grid for NA Electrical', () => {
    const dataFields = [
      'itemId',
      'itemType',
      'catalogNumber',
      'drawingName',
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
      'workBreakdown1'
    ];
    const config = TestBed.inject(SummaryGridNaElectricalConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide a storage key for saving grid state that is unique to the user and summary grid', () => {
    userIdSubject.next('user-id-1');

    const config = TestBed.inject(SummaryGridNaElectricalConfig);
    expect(config.options.stateStoring.storageKey).toEqual('summary-grid-user-state-user-id-1');
  });
});

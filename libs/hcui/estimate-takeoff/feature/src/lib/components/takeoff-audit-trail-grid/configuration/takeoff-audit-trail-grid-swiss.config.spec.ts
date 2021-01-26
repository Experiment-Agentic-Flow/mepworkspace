import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { of, ReplaySubject } from 'rxjs';
import { StateService } from '../../../application-services/state.service';
import { TakeoffAuditTrailGridColumnDefinition } from './takeoff-audit-trail-grid-column-definition';
import { TakeoffAuditTrailGridSwissConfig } from './takeoff-audit-trail-grid-swiss.config';

describe('TakeoffAuditTrailGridSwissConfig', () => {
  let currencySymbolSubject: ReplaySubject<string>;
  let userIdSubject: ReplaySubject<string>;
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {}
    };
    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
      userId$: userIdSubject.asObservable()
    };
    TestBed.configureTestingModule({
      providers: [
        TakeoffAuditTrailGridSwissConfig,
        TakeoffAuditTrailGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub }
      ]
    });
  });

  it('should provide currency to TakeoffAuditTrail grid for NA Electrical', () => {
    currencySymbolSubject.next('CHF');

    const config = TestBed.inject(TakeoffAuditTrailGridSwissConfig);
    expect(config.options.currencySymbol).toEqual('CHF');
  });

  it('should provide the right columns to TakeoffAuditTrail grid for NA Electrical', () => {
    const dataFields = [
      'catalogueNumber',
      'itemDescription',
      'quantity',
      'price',
      'discountMultiplier',
      'netPrice',
      'laborHours',
      'pricePerUnit',
      'totalPrice',
      'totalLabor'
    ];
    const config = TestBed.inject(TakeoffAuditTrailGridSwissConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });

  it('should provide a storage key for saving grid state that is unique to the user and TakeoffAuditTrail grid', () => {
    userIdSubject.next('user-id-1');

    const config = TestBed.inject(TakeoffAuditTrailGridSwissConfig);
    expect(config.options.stateStoring.storageKey).toEqual('takeoff-audit-trail-grid-user-state-user-id-1');
  });
});

import { TestBed } from '@angular/core/testing';
import { TranslocoService } from '@ngneat/transloco';
import { ReplaySubject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { DirectCostsGridColumnDefinition } from './direct-costs-grid-column-definition';
import { DirectCostsGridConfig } from './direct-costs-grid-config';

describe('DirectCostsGridConfig', () => {
  let userIdSubject: ReplaySubject<string>;
  let currencySymbolSubject: ReplaySubject<string>;
  beforeEach(() => {
    const translocoServiceStub = {
      translate() {},
    };

    currencySymbolSubject = new ReplaySubject(1);
    userIdSubject = new ReplaySubject(1);

    const stateServiceStub = <any>{
      currencySymbol$: currencySymbolSubject.asObservable(),
      userId$: userIdSubject.asObservable(),
    };

    TestBed.configureTestingModule({
      providers: [
        DirectCostsGridConfig,
        DirectCostsGridColumnDefinition,
        { provide: TranslocoService, useFactory: () => translocoServiceStub },
        { provide: StateService, useFactory: () => stateServiceStub },
      ],
    });
  });

  it('should provide currency to Direct Costs grid', () => {
    currencySymbolSubject.next('$e');
    const config = TestBed.inject(DirectCostsGridConfig);
    expect(config.options.currencySymbol).toEqual('$e');
  });

  it('should provide the right columns to Direct Costs grid', () => {
    const dataFields = ['category', 'description', 'status', 'creationDate', 'approvedDate', 'total'];
    const config = TestBed.inject(DirectCostsGridConfig);

    expect(config.options.columns.length).toEqual(dataFields.length);
    dataFields.forEach((dataField, index) => {
      expect(config.options.columns[index].dataField).toEqual(dataField);
    });
  });
});

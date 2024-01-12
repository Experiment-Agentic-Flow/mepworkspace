import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { of } from 'rxjs';
import { ApplicationSettingsDataAccessStateService } from './application-settings-data-access-state.service';

describe('ApplicationSettingsDataAccessStateService', () => {
  const customerFacade = <any>{
    selectedCustomer$: of(),
    sku$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsDataAccessStateService,
        { provide: CustomerFacade, useFactory: () => customerFacade },
      ],
    });
  });

  it('should provide the customerName', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = of(<any>{ accountName: 'Account Name' });

    const emits = [];
    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
    subject.customerName$.subscribe((e) => emits.push(e));

    expect(emits[0]).toEqual('Account Name');
  });
});

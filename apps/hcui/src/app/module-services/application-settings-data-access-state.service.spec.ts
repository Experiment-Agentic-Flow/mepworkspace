import { TestBed } from '@angular/core/testing';
import { CustomerFacade } from '@hcworkspace/shared/mep-license/data-access';
import { LuckinsSetupService } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { ApplicationSettingsDataAccessStateService } from './application-settings-data-access-state.service';
import { of } from 'rxjs';

describe('ApplicationSettingsDataAccessStateService', () => {
  const luckinsSetupService = <any>{
    createCustomer() {},
    createContractManagementDb() {},
  };
  const customerFacade = <any>{
    selectedCustomer$: of(),
    sku$: of(),
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsDataAccessStateService,
        { provide: LuckinsSetupService, useFactory: () => luckinsSetupService },
        { provide: CustomerFacade, useFactory: () => customerFacade },
      ],
    });
  });

  describe('selectedCustomer$', () => {
    it('should set "customerName" to value of "accountName" on customer facade', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.selectedCustomer$ = of(<any>{ accountName: 'Account Name' });

      const emits = [];
      const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);
      subject.customerName$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual('Account Name');
    });
  });

  it('should call createLuckinsCustomer', () => {
    const luckinsSetupService: LuckinsSetupService = TestBed.inject(LuckinsSetupService);
    const luckinsSetupServiceSpy = spyOn(luckinsSetupService, 'createCustomer');
    const subject: ApplicationSettingsDataAccessStateService = TestBed.inject(
      ApplicationSettingsDataAccessStateService
    );

    subject.createLuckinsCustomer('customer-name', 'UK');

    expect(luckinsSetupServiceSpy).toHaveBeenCalled();
  });
});

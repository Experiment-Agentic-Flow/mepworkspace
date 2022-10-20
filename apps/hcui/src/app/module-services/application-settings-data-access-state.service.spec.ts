import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { LuckinsSetupService } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { ApplicationSettingsDataAccessStateService } from './application-settings-data-access-state.service';
import { of } from 'rxjs';
import { hot } from 'jasmine-marbles';

describe('ApplicationSettingsDataAccessStateService', () => {
  const luckinsSetupService = <any>{
    createCustomer() {},
    createContractManagementDb() {},
  };

  const licenseFacade = <any>{
    featureFlagData$: of(),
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
        { provide: LicenseFacade, useFactory: () => licenseFacade },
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

  describe('improveIndustrySelectionEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_ImproveIndustrySelection: value } });
        const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);

        expect(subject.improveIndustrySelectionEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('hvacIndustryEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_HVAC: value } });
        const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);

        const emits = [];
        subject.hvacIndustryEnabled$.subscribe((enabled) => emits.push(enabled));

        expect(emits[0]).toEqual(value);
      })
    );
  });
});

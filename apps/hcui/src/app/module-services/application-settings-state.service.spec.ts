import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { LuckinsSetupService } from '@hcworkspace/hcui/legacy/luckinsmodule';
import { hot } from 'jasmine-marbles/es6';
import { of } from 'rxjs';
import { ApplicationSettingsApiService } from './application-settings-state.service';

describe('ApplicationSettingsApiService', () => {
  const licenseFacade = <any>{
    flagsLoaded$: of(),
    license$: of(),
    isEUContent$: of(),
    isCHLicenseFlag$: of(),
    featureProjects$: of(false),
    featureFlagData$: of(),
  };
  const applicationSettingsFacade = <any>{
    companyIndustry$: of(),
  };
  const lauckinsSetupService = <any>{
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
        ApplicationSettingsApiService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: LuckinsSetupService, useFactory: () => lauckinsSetupService },
        { provide: CustomerFacade, useFactory: () => customerFacade },
      ],
    });
  });

  it('should call createLuckinsCustomer', () => {
    const luckinsSetupService: LuckinsSetupService = TestBed.inject(LuckinsSetupService);
    const luckinsSetupServiceSpy = spyOn(luckinsSetupService, 'createCustomer');
    const subject: ApplicationSettingsApiService = TestBed.inject(ApplicationSettingsApiService);

    subject.createLuckinsCustomer('customer-name', 'UK');

    expect(luckinsSetupServiceSpy).toHaveBeenCalled();
  });

  describe('selectedCustomer$', () => {
    it('should set "customerName" to value of "accountName" on customer facade', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.selectedCustomer$ = of(<any>{ accountName: 'Account Name' });

      const emits = [];
      const subject = TestBed.inject(ApplicationSettingsApiService);
      subject.customerName$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual('Account Name');
    });

    it('should set "customerId" to value of "accountId" on customer facade', () => {
      const customerFacade = TestBed.inject(CustomerFacade);
      customerFacade.selectedCustomer$ = of(<any>{ accountId: 'Account Id' });

      const emits = [];
      const subject = TestBed.inject(ApplicationSettingsApiService);
      subject.customerId$.subscribe((e) => emits.push(e));

      expect(emits[0]).toEqual('Account Id');
    });
  });

  describe('improveIndustrySelectionEnabled$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_ImproveIndustrySelection: value } });
        const subject = TestBed.inject(ApplicationSettingsApiService);

        expect(subject.improveIndustrySelectionEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});

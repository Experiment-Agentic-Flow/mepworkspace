import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { LuckinsSetupService } from '@hcworkspace/hcui-legacy-luckinsmodule';
import { ApplicationSettingsApiService } from './application-settings-state.service';
import { EMPTY, of } from 'rxjs';
import { cold } from 'jasmine-marbles';

describe('ApplicationSettingsApiService', () => {
  const licenseFacade = <any>{
    flagsLoaded$: of(),
    license$: of(),
    featureFlagData$: of(),
    isCHLicenseFlag$: of(),
  };
  const applicationSettingsFacade = <any>{
    companyIndustry$: of(),
  };
  const lauckinsSetupService = <any>{};
  const customerFacadeStub = <any>{
    sku$: EMPTY,
    selectedCustomer$: EMPTY,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsApiService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: LuckinsSetupService, useFactory: () => lauckinsSetupService },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ],
    });
  });

  it('should call createLuckinsCustomer and createContractManagementDb', () => {
    const subject: ApplicationSettingsApiService = TestBed.inject(ApplicationSettingsApiService);
    subject.createLuckinsCustomer('customer-name', 'UK');

    expect(subject).toBeTruthy();
  });

  it('should set companyName to the name of the selected customer', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = cold('a', { a: { name: 'test' } });

    const subject = TestBed.inject(ApplicationSettingsApiService);

    expect(subject.customerName$).toBeObservable(cold('a', { a: 'test' }));
  });

  it('should set customerId to the name of the selected customer', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = cold('a', { a: { id: 'test' } });

    const subject = TestBed.inject(ApplicationSettingsApiService);

    expect(subject.customerId$).toBeObservable(cold('a', { a: 'test' }));
  });

  it('should set "isEUContent$" to value of "isEUContent$" flag from the license facade featureFlagData', () => {
    const licenseFacade = TestBed.inject(LicenseFacade);
    licenseFacade.featureFlagData$ = of(<any>{ TruEst_UKLicense: false, TruEst_SwissLicense: true });

    const emits = [];
    const subject = TestBed.inject(ApplicationSettingsApiService);
    subject.isEUContent$.subscribe((e) => emits.push(e));

    expect(emits[0]).toBeTruthy();
  });
});

import { TestBed } from '@angular/core/testing';
import { EMPTY, of } from 'rxjs';
import { cold } from 'jasmine-marbles';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { ApplicationSettingsDataAccessStateService } from './application-settings-data-access-state.service';
import { hot } from 'jasmine-marbles';

describe('ApplicationSettingsDataAccessStateService', () => {
  const licenseFacade = <any>{
    flagsLoaded$: of(),
    license$: of(),
    featureFlagData$: of(),
    isCHLicenseFlag$: of(),
  };
  const applicationSettingsFacade = <any>{
    companyIndustry$: of(),
  };
  const customerFacadeStub = <any>{
    sku$: EMPTY,
    selectedCustomer$: EMPTY,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        ApplicationSettingsDataAccessStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: CustomerFacade, useFactory: () => customerFacadeStub },
      ],
    });
  });

  it('should call createLuckinsCustomer and createContractManagementDb', () => {
    const subject: ApplicationSettingsDataAccessStateService = TestBed.inject(
      ApplicationSettingsDataAccessStateService
    );
    subject.createLuckinsCustomer('customer-name', 'UK');

    expect(subject).toBeTruthy();
  });

  it('should set companyName to the name of the selected customer', () => {
    const customerFacade = TestBed.inject(CustomerFacade);
    customerFacade.selectedCustomer$ = cold('a', { a: { accountName: 'test' } });

    const subject = TestBed.inject(ApplicationSettingsDataAccessStateService);

    expect(subject.customerName$).toBeObservable(cold('a', { a: 'test' }));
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

        expect(subject.hvacIndustryEnabled$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});

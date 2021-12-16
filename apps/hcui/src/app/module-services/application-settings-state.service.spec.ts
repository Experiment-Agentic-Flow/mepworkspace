import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { LuckinsSetupService } from '@hcworkspace/luckinsmodule';
import { ApplicationSettingsApiService } from './application-settings-state.service';
import { of } from 'rxjs';

describe('ApplicationSettingsApiService', () => {
  const licenseFacade = <any>{
    flagsLoaded$: of(),
    license$: of(),
    isEUContent$: of(),
    isCHLicenseFlag$: of(),
    featureProjects$: of(false)
  };
  const applicationSettingsFacade = <any>{
    companyIndustry$: of()
  };
  const lauckinsSetupService = <any>{
    createCustomer() { },
    createContractManagementDb() { }
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApplicationSettingsApiService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: LuckinsSetupService, useFactory: () => lauckinsSetupService },
        { provide: CustomerFacade, useValue: {} }],
    });
  });

  it('should call createLuckinsCustomer', () => {
    const luckinsSetupService: LuckinsSetupService = TestBed.inject(LuckinsSetupService);
    const luckinsSetupServiceSpy = spyOn(luckinsSetupService, 'createCustomer');
    const subject: ApplicationSettingsApiService = TestBed.inject(ApplicationSettingsApiService);

    subject.createLuckinsCustomer('customer-name', 'UK');

    expect(luckinsSetupServiceSpy).toHaveBeenCalled();
  });

});

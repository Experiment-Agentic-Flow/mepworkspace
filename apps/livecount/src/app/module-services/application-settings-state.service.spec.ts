import { TestBed } from '@angular/core/testing';
import { CustomerFacade, LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { LuckinsSetupService } from '@hcworkspace/luckinsmodule';
import { ApplicationSettingsApiService } from './application-settings-state.service';
import { of } from 'rxjs';

describe('ApplicationSettingsApiService', () => {
  const licenseFacade = <any>{
    flagsLoaded$: of(),
    license$: of(),
    isEUContent$: of(),
    isCHLicenseFlag$: of()
  };
  const applicationSettingsFacade = <any>{
    companyIndustry$: of()
  };
  const lauckinsSetupService = <any>{
  };
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ApplicationSettingsApiService,
        { provide: LicenseFacade, useFactory: () => licenseFacade },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacade },
        { provide: LuckinsSetupService, useFactory: () => lauckinsSetupService },
        { provide: CustomerFacade, useValue: {}}],
    });
  });

 it('should call createLuckinsCustomer and createContractManagementDb', () => {
    const subject: ApplicationSettingsApiService = TestBed.inject(ApplicationSettingsApiService);
    subject.createLuckinsCustomer('customer-name','UK');

    expect(subject).toBeTruthy();
  });

});

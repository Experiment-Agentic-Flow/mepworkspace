import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsConfig, ApplicationSettingsConfigService, ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EMPTY, of } from 'rxjs';
import { EstimatesStateService } from './estimates-state.service';
import { ProjectsFacade } from '@hcworkspace/hcui/projects/data-access';

describe('EstimatesStateService', () => {
  beforeEach(() => {
    const appSettingsConfig: ApplicationSettingsConfig = <any>{
      applicationSettingsURI: 'https://applicationsettingsTest',
      regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' }
    };

    const licenseFacadeStub: LicenseFacade = <any>{
      isUkLicense$: of(),
      isCHLicense$: of(),
      featureScheduleItems$: of(),
      featureMCAALabor$: of(),
      isEUContent$: of(),
      featureFlagData$: of(),
      featureNewEstimates$: of(),
      featureProjects$: of()
    };

    const appSettingsFacadeStub: ApplicationSettingsFacade = <any>{
      get region$() {
        return EMPTY;
      },
      get industry$() {
        return EMPTY;
      },
      companySettings$: of()
    };

    const projectsFacadeStub: ProjectsFacade = <any>{
      selectedProjectId$: of("123456")
    }

    const wbsFacadeStub: WbsFacade = <any>{
      resetLastUserWbsNode() { }
    };

    TestBed.configureTestingModule({
      providers: [
        EstimatesStateService,
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: MepAuthenticateFacade, useFactory: () => MockService(MepAuthenticateFacade) },
        { provide: WbsFacade, useFactory: () => wbsFacadeStub },
        { provide: DrawingsFacade, useFactory: () => MockService(DrawingsFacade) },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
        { provide: ProjectsFacade, useFactory: () => projectsFacadeStub },
      ],
    });
  });

  it('should call resetLastUserWbsNode()', () => {
    const stateService = TestBed.inject(EstimatesStateService);
    stateService.resetUnassignedScheduleItems();
    stateService.resetLastUserWbsNode();

    expect(stateService).toBeTruthy();
  });

  it('should call selectProject()', () => {
    const stateService = TestBed.inject(EstimatesStateService);
    stateService.setProjectId('test');

    expect(stateService).toBeTruthy();
  });

});

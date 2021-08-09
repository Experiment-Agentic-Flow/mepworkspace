import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsConfig, ApplicationSettingsConfigService, ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { LaborUnits, LocalesRecord } from '@hcworkspace/data-models/estimate-models';
import { McaaFacade } from '@hcworkspace/hcui/mcaa/data-access';
import { EstimateLineItemSummaryService } from '@hcworkspace/hcui/summary/data-access';
import { WbsFacade } from '@hcworkspace/hcui/wbs/data-access';
import { ScheduleItemsFacade } from '@hcworkspace/schedule-items';
import { BuildingDataSearchService } from '@hcworkspace/shared/content-providers/building-data/data-access';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { MockService } from 'ng-mocks';
import { EstimatesStateService } from './estimates-state.service';

describe('EstimatesStateService', () => {
  beforeEach(() => {
    const appSettingsConfig: ApplicationSettingsConfig = <any>{
      applicationSettingsURI: 'https://applicationsettingsTest',
      regionLocales: <LocalesRecord>{ US: 'en-US', CA: 'en-US', UK: 'en-GB', CH: 'de-CH' }
    };
    
    TestBed.configureTestingModule({
      providers: [
        EstimatesStateService,
        { provide: LicenseFacade, useFactory: () => MockService(LicenseFacade) },
        { provide: ApplicationSettingsFacade, useFactory: () => MockService(ApplicationSettingsFacade) },
        { provide: McaaFacade, useFactory: () => MockService(McaaFacade) },
        { provide: MepAuthenticateFacade, useFactory: () => MockService(MepAuthenticateFacade) },
        { provide: ScheduleItemsFacade, useFactory: () => MockService(ScheduleItemsFacade) },
        { provide: WbsFacade, useFactory: () => MockService(WbsFacade) },
        { provide: DrawingsFacade, useFactory: () => MockService(DrawingsFacade) },
        { provide: EstimateLineItemSummaryService, useFactory: () => MockService(EstimateLineItemSummaryService) },
        { provide: BuildingDataSearchService, useFactory: () => MockService(BuildingDataSearchService) },
        { provide: ApplicationSettingsConfigService, useFactory: () => appSettingsConfig },
      ],
    });
  });

  it('should reset unassigned schedule items', () => {
    const scheduleItemsFacade = TestBed.inject(ScheduleItemsFacade);
    const stateService = TestBed.inject(EstimatesStateService);
    spyOn(scheduleItemsFacade, 'resetUnassignedScheduleItems');

    stateService.resetUnassignedScheduleItems();

    expect(scheduleItemsFacade.resetUnassignedScheduleItems).toHaveBeenCalled();
  });

  it('should reset last user wbs node', () => {
    const wbsFacade = TestBed.inject(WbsFacade);
    const stateService = TestBed.inject(EstimatesStateService);
    spyOn(wbsFacade, 'resetLastUserWbsNode');

    stateService.resetLastUserWbsNode();

    expect(wbsFacade.resetLastUserWbsNode).toHaveBeenCalled();
  });
});

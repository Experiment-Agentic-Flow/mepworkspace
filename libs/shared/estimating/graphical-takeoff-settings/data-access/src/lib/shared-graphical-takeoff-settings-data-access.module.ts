import { NgModule } from '@angular/core';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { SharedGraphicalTakeoffSettingsFacade } from './+state/shared-graphical-takeoff-settings.facade';
import { SharedGraphicalTakeoffSettingsApiService } from './api-services/graphical-takeoff-settings-api-service';

@NgModule({
  providers: [
    SharedGraphicalTakeoffSettingsFacade,
    { provide: SharedGraphicalTakeoffSettingsApi, useExisting: SharedGraphicalTakeoffSettingsApiService },
  ],
})
export class SharedGraphicalTakeoffSettingsDataAccessModule {}

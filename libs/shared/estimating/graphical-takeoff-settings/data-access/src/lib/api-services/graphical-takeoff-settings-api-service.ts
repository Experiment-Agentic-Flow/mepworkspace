import { Injectable } from '@angular/core';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { SharedGraphicalTakeoffSettingsFacade } from '../+state/shared-graphical-takeoff-settings.facade';

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffSettingsApiService implements SharedGraphicalTakeoffSettingsApi {
  constructor(private sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade) {}

  graphicalTakeoffSettings$ = this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$;
  graphicalTakeoffSettings = this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings;

  canvasSettings$ = this.sharedGraphicalTakeoffSettingsFacade.canvasSettings$;
  canvasSettings = this.sharedGraphicalTakeoffSettingsFacade.canvasSettings;
}

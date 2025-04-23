import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { CanvasSettings, defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffMainFeatureStateService extends StateService {
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );

  constructor(private sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade) {
    super();
  }

  ensureCanvasSettings(canvasSettings: CanvasSettings): CanvasSettings {
    if (!canvasSettings) {
      canvasSettings = defaultData.canvasSettings;
    } else if (!canvasSettings.polarSettings) {
      canvasSettings.polarSettings = defaultData.canvasSettings.polarSettings;
    }
    return canvasSettings;
  }
}

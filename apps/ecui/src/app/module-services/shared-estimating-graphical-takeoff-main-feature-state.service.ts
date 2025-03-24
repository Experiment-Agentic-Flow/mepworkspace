import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { CanvasSettings, defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffMainFeatureStateService extends StateService {
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => this.ensureCanvasSettings(userSettings?.canvasSettings))
  );
  enableAddersElevation$ = this.featureFlagApi.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_AddersElevation || environment.features.addersElevation)
  );

  constructor(
    private featureFlagApi: FeatureFlagsApi,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService
  ) {
    super();
  }

  ensureCanvasSettings(canvasSettings: CanvasSettings): CanvasSettings {
    if ( ! canvasSettings) {
      canvasSettings = defaultData.canvasSettings;
    } else if ( ! canvasSettings.polarSettings) {
      canvasSettings.polarSettings = defaultData.canvasSettings.polarSettings;
    }
    return canvasSettings;
  }  
}

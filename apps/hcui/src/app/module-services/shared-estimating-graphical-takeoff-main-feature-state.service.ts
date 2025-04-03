import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffMainFeatureStateService extends StateService {
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );
  enableAddersElevation$ = this.featureFlagsApi.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_AddersElevation || environment.features.addersElevation)
  );

  constructor(
    private featureFlagsApi: FeatureFlagsApi,
    private sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade
  ) {
    super();
  }
}

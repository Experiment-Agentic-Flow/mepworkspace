import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffMainFeatureStateService extends StateService {
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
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

  canDeleteLinkedAnnotations = () => false;
}

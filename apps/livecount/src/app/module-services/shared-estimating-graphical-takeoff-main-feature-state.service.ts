import { Injectable } from '@angular/core';
import {
  CanvasSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffMainFeatureStateService extends StateService {
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );
  enableAddersElevation$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_AddersElevation || environment.features.addersElevation)
  );
 
  constructor(
    private licenseFacade: LicenseFacade,
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService  ) {
    super();
  }

  canDeleteLinkedAnnotations = () => false;
}

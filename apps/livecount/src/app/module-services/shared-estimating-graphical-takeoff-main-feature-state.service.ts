import { Injectable } from '@angular/core';
import {
  CanvasSettings,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { map } from 'rxjs/operators';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffMainFeatureStateService extends StateService {
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings as CanvasSettings)
  );
 
  constructor(
    private sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService  ) {
    super();
  }

  canDeleteLinkedAnnotations = () => false;
}

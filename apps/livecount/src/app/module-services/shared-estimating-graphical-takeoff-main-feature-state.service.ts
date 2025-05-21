import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-main/feature';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffMainFeatureStateService extends StateService {
  canvasSettings$ = this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$.pipe(
    map((userSettings) => userSettings?.canvasSettings)
  );

  constructor(private sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade) {
    super();
  }
}

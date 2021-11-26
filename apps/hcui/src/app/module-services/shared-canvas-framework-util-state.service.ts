import { Injectable } from '@angular/core';
import { PerformanceSettings } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/shared/canvas-framework/util';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/user-settings/data-access';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedCanvasFrameworkUtilStateService extends StateService {
  performanceSettings$: Observable<PerformanceSettings>;

  constructor(private sharedUserSettingsFacade: SharedUserSettingsFacade) {
    super();
    this.performanceSettings$ = this.sharedUserSettingsFacade.performanceSettings$;
  }
}

import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/canvas-framework/util';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/user-settings/data-access';
import { CanvasRenderSettings, CanvasSettings } from '@hcworkspace/shared/user-settings/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedCanvasFrameworkUtilStateService extends StateService {
  renderSettings$: Observable<CanvasRenderSettings>;
  canvasSettings$: Observable<CanvasSettings>;

  constructor(sharedUserSettingsFacade: SharedUserSettingsFacade) {
    super();
    this.renderSettings$ = sharedUserSettingsFacade.renderSettings$;
    this.canvasSettings$ = sharedUserSettingsFacade.canvasSettings$;
  }
}

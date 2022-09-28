import { Injectable } from '@angular/core';
import { SymbolPoint } from '@hcworkspace/data-models/estimate-models';
import { StateService } from '@hcworkspace/shared/canvas-framework/util';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { CanvasRenderSettings, CanvasSettings, defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
@Injectable({
  providedIn: 'root',
})
export class SharedCanvasFrameworkUtilStateService extends StateService {
  renderSettings$: Observable<CanvasRenderSettings>;
  canvasSettings$: Observable<CanvasSettings>;
  symbolPoints$: Observable<SymbolPoint[]>;

  constructor(sharedUserSettingsFacade: SharedUserSettingsFacade, symbolPointsFacade: SymbolPointsFacade) {
    super();
    this.renderSettings$ = sharedUserSettingsFacade.userSettings$.pipe(
      map((settings) => settings?.performanceSettings ?? defaultData.performanceSettings as CanvasRenderSettings)
    );
    this.canvasSettings$ = sharedUserSettingsFacade.userSettings$.pipe(
      map((settings) => settings?.canvasSettings ?? defaultData.canvasSettings as CanvasSettings)
    );
    this.symbolPoints$ = symbolPointsFacade.allSymbolPoints$;
  }
}

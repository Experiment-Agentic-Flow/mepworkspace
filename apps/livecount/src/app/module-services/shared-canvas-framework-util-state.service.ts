import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/canvas-framework/util';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/estimating/user-settings/data-access';
import { CanvasRenderSettings, CanvasSettings } from '@hcworkspace/shared/estimating/user-settings/model';
import { Observable } from 'rxjs';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';

@Injectable({
  providedIn: 'root',
})
export class SharedCanvasFrameworkUtilStateService extends StateService {
  renderSettings$: Observable<CanvasRenderSettings>;
  canvasSettings$: Observable<CanvasSettings>;
  symbolPoints$: Observable<SymbolPoint[]>;

  constructor(sharedUserSettingsFacade: SharedUserSettingsFacade, symbolPointsFacade: SymbolPointsFacade) {
    super();
    this.renderSettings$ = sharedUserSettingsFacade.renderSettings$;
    this.canvasSettings$ = sharedUserSettingsFacade.canvasSettings$;
    this.symbolPoints$ = symbolPointsFacade.allSymbolPoints$;
  }
}

import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/canvas-framework/util';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/user-settings/data-access';
import { CanvasRenderSettings } from '@hcworkspace/shared/user-settings/model';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedCanvasFrameworkUtilStateService extends StateService {
  renderSettings$: Observable<CanvasRenderSettings>;
  public symbolPoints$: Observable<any>;

  constructor(sharedUserSettingsFacade: SharedUserSettingsFacade,
              private symbolPointsFacade: SymbolPointsFacade
              ) {
    super();
    this.renderSettings$ = sharedUserSettingsFacade.renderSettings$;
    this.symbolPoints$ = symbolPointsFacade.allSymbolPoints$;
  }
}

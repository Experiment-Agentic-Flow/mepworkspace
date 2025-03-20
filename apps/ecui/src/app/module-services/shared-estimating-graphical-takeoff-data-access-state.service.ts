import { Injectable, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  CanvasRenderSettings,
  CanvasSettings,
  defaultData,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffDataAccessStateService extends StateService {
  renderSettings$: Observable<CanvasRenderSettings>;
  canvasSettings$: Observable<CanvasSettings>;
  canvasSettings: Signal<CanvasSettings>;
  symbolPoints$: Observable<SymbolPoint[]>;
  enableTrimbleConnectProjects$ = of(false);

  constructor(
    sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    symbolPointsFacade: SymbolPointsFacade
  ) {
    super();
    this.renderSettings$ = sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((settings) => settings?.performanceSettings ?? defaultData.performanceSettings)
    );
    this.canvasSettings$ = sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((settings) => settings?.canvasSettings ?? defaultData.canvasSettings)
    );
    this.canvasSettings = toSignal(this.canvasSettings$);
    this.symbolPoints$ = symbolPointsFacade.allSymbolPoints$;
  }
}

import { Injectable, Signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { SharedGraphicalTakeoffSettingsFacade } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-data-access';
import {
  CanvasRenderSettings,
  CanvasSettings,
  defaultData,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffDataAccessStateService extends StateService {
  renderSettings$: Observable<CanvasRenderSettings>;
  canvasSettings$: Observable<CanvasSettings>;
  canvasSettings: Signal<CanvasSettings>;
  symbolPoints$: Observable<SymbolPoint[]>;
  enableTrimbleConnectProjects$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;

  constructor(
    private livecountConnectLicenseService: LivecountConnectLicenseService,
    symbolPointsFacade: SymbolPointsFacade,
    private sharedGraphicalTakeoffSettingsFacade: SharedGraphicalTakeoffSettingsFacade,
  ) {
    super();
    this.renderSettings$ =  this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$.pipe(
      map((settings) => settings?.performanceSettings ?? defaultData.performanceSettings)
    );
    this.canvasSettings$ = this.sharedGraphicalTakeoffSettingsFacade.graphicalTakeoffSettings$.pipe(
      map((settings) => settings?.canvasSettings ?? defaultData.canvasSettings)
    );
    this.canvasSettings = toSignal(this.canvasSettings$);
    this.symbolPoints$ = symbolPointsFacade.allSymbolPoints$;
  }
}

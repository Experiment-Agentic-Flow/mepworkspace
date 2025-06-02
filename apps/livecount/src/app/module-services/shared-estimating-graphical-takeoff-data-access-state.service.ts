import { Injectable } from '@angular/core';
import { SharedGraphicalTakeoffSettingsApi } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-api';
import { CanvasRenderSettings, defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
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
  symbolPoints$: Observable<SymbolPoint[]>;
  enableTrimbleConnectProjects$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;

  constructor(
    private livecountConnectLicenseService: LivecountConnectLicenseService,
    symbolPointsFacade: SymbolPointsFacade,
    private sharedGraphicalTakeoffSettingsApi: SharedGraphicalTakeoffSettingsApi
  ) {
    super();
    this.renderSettings$ = this.sharedGraphicalTakeoffSettingsApi.graphicalTakeoffSettings$.pipe(
      map((settings) => settings?.performanceSettings ?? defaultData.performanceSettings)
    );
    this.symbolPoints$ = symbolPointsFacade.allSymbolPoints$;
  }
}

import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasRenderSettings, CanvasSettings } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { defaultData } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { LivecountConnectLicenseService } from './livecount-connect-license.service';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffDataAccessStateService extends StateService {
  canSelectMultipleAnnotationGroups$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_MultipleSelectAnnotations)
  );
  renderSettings$: Observable<CanvasRenderSettings>;
  canvasSettings$: Observable<CanvasSettings>;
  symbolPoints$: Observable<SymbolPoint[]>;
  enableTrimbleConnectProjects$ = this.livecountConnectLicenseService.enableTrimbleConnectProjects$;

  constructor(
    private licenseFacade: LicenseFacade,
    private livecountConnectLicenseService: LivecountConnectLicenseService,
    sharedGraphicalTakeoffSettingsStateService: SharedGraphicalTakeoffSettingsStateService,
    symbolPointsFacade: SymbolPointsFacade
  ) {
    super();
    this.renderSettings$ = sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((settings) => settings?.performanceSettings ?? (defaultData.performanceSettings as CanvasRenderSettings))
    );
    this.canvasSettings$ = sharedGraphicalTakeoffSettingsStateService.userSettings$.pipe(
      map((settings) => settings?.canvasSettings ?? (defaultData.canvasSettings as CanvasSettings))
    );
    this.symbolPoints$ = symbolPointsFacade.allSymbolPoints$;
  }
}

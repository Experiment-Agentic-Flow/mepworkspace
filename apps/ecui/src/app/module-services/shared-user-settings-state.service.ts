import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared-estimating-canvas-user-settings-feature';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { Observable, of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map, pluck } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { MeasurementUnits } from '@hcworkspace/data-models/estimate-models';
import { SharedUserSettingsDataAccessStateService } from './shared-user-settings-data-access-state.service';
import { KeyboardShortcuts } from '@hcworkspace/shared-estimating-canvas-user-settings-model';
import { SharedUserSettingsFacade } from '@hcworkspace/shared-user-settings-data-access';

@Injectable({
  providedIn: 'root',
})
export class SharedUserSettingsStateService extends StateService {
  allSymbolPoints$;
  selectedSymbolPointIds$;
  enableAddersElevationFeature$: Observable<boolean>;
  enableShowOnDrawingFeature$: Observable<boolean>;
  enablePolarModeSettingsfeature$: Observable<boolean>;
  enableSymbolPointsFeature$: Observable<boolean>;
  enableStylesFeature$: Observable<boolean>;
  enablePerformanceFeature$: Observable<boolean>;
  isEUContent$: Observable<boolean>;
  defaultMeasurementUnits$: Observable<MeasurementUnits>;
  enableKeyboardShortcutsFeature$: Observable<boolean>;
  defaultKeyboardShortcuts$: Observable<KeyboardShortcuts>;
  enableSelectionOutlineFeature$: Observable<boolean>;
  userSettings$ : Observable<any>;

  constructor(
    private symbolPointsFacade: SymbolPointsFacade,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private sharedUserSettingsDataAccessStateService: SharedUserSettingsDataAccessStateService,
    private sharedUserSettingsFacade: SharedUserSettingsFacade,
  ) {
    super();
    const environmentFeatures = environment.features;
    this.userSettings$ = this.sharedUserSettingsFacade.userSettings$;

    this.allSymbolPoints$ = this.symbolPointsFacade.allSymbolPoints$;
    this.selectedSymbolPointIds$ = this.symbolPointsFacade.selectedSymbolPointIds$;
    this.enableAddersElevationFeature$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_AddersElevation || environmentFeatures.addersElevation)
    );
    this.enableShowOnDrawingFeature$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_ShowOnDrawing || environmentFeatures.showOnDrawing)
    );
    this.enablePolarModeSettingsfeature$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_PolarMode || environmentFeatures.polarModeSettings)
    );
    this.enableSymbolPointsFeature$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_SymbolPoints || environmentFeatures.symbolPoints)
    );
    this.enableStylesFeature$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_Styles || environmentFeatures.styles)
    );
    this.enablePerformanceFeature$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_CanvasRendering || environmentFeatures.canvasRendering)
    );
    this.isEUContent$ = licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_UKLicense || data.TruEst_SwissLicense)
    );
    this.defaultMeasurementUnits$ = this.applicationSettingsFacade.applicationSettings$.pipe(
      pluck('estimationSettings', 'defaultMeasurementUnits')
    );
    this.enableKeyboardShortcutsFeature$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_KeyboardShortcuts || environmentFeatures.keyboardShortcuts)
    );
    this.defaultKeyboardShortcuts$ = this.sharedUserSettingsDataAccessStateService.defaultKeyboardShortcuts$;
    this.enableSelectionOutlineFeature$ = this.licenseFacade.featureFlagData$.pipe(
      map((data) => data.TruEst_LC_SelectionOutline || environmentFeatures.selectionOutline)
    );
  }
  public loadAllSymbolPoints() {
    this.symbolPointsFacade.loadSymbolPoints();
  }

  public loadSelectedSymbolPointIds() {
    this.symbolPointsFacade.loadSelectedSymbolPointIds();
  }

  public updateSelectedSymbolPointIds(selectedSymbolPointIDs: string[]) {
    this.symbolPointsFacade.saveSelectedSymbolPointIds(selectedSymbolPointIDs);
  }

  public setDefaultMeasurementUnits(measurementUnits: MeasurementUnits) {
    this.applicationSettingsFacade.setDefaultMeasurementUnits(measurementUnits);
  }
  
  public saveUserSettings(settings){
    this.sharedUserSettingsFacade.saveUserSettings(settings);
  }
}

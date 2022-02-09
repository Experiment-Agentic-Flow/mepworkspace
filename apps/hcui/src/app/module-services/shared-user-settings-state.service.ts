import { Injectable } from '@angular/core';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { KEY_BINDING_ACTION, MeasurementUnits } from '@hcworkspace/data-models/estimate-models';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { SymbolPointsFacade } from '@hcworkspace/shared/symbol-points/data-access';
import { StateService } from '@hcworkspace/shared/user-settings/feature';
import { Observable, of } from 'rxjs';
import { map, pluck } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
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
  defaultKeyboardShortcuts$ = of({
    [KEY_BINDING_ACTION.pan]: 'p',
    [KEY_BINDING_ACTION.select]: 's',
    [KEY_BINDING_ACTION.count]: 'c',
    [KEY_BINDING_ACTION.length]: 'l',
    [KEY_BINDING_ACTION.polygon]: 'a',
    [KEY_BINDING_ACTION.search]: 'f',
    [KEY_BINDING_ACTION.disconnect]: 'g',
    [KEY_BINDING_ACTION.uncount]: 'shift',
    [KEY_BINDING_ACTION.polar]: 'ctrl',
    [KEY_BINDING_ACTION.undo]: 'esc',
    [KEY_BINDING_ACTION.copy]: 'ctrl+c',
    [KEY_BINDING_ACTION.paste]: 'ctrl+v'
  });

  constructor(
    private symbolPointsFacade: SymbolPointsFacade,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade
  ) {
    super();
    const environmentFeatures = environment.features;

    this.allSymbolPoints$ = this.symbolPointsFacade.allSymbolPoints$;
    this.selectedSymbolPointIds$ = this.symbolPointsFacade.selectedSymbolPointIds$;
    this.enableAddersElevationFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_AddersElevation || environmentFeatures.addersElevation));
    this.enableShowOnDrawingFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_ShowOnDrawing || environmentFeatures.showOnDrawing));
    this.enablePolarModeSettingsfeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_PolarMode || environmentFeatures.polarModeSettings));
    this.enableSymbolPointsFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_SymbolPoints || environmentFeatures.symbolPoints));
    this.enableStylesFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_Styles || environmentFeatures.styles));
    this.enablePerformanceFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_CanvasRendering || environmentFeatures.canvasRendering));
    this.isEUContent$ = licenseFacade.isEUContent$;
    this.defaultMeasurementUnits$ = this.applicationSettingsFacade.companySettings$.pipe(
      pluck('estimationSettings', 'defaultMeasurementUnits')
    );
    this.enableKeyboardShortcutsFeature$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_KeyboardShortcuts || environmentFeatures.keyboardShortcuts));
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
}

import { Injectable } from '@angular/core';
import { MeasurementUnits } from '@hcworkspace/data-models/estimate-models';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { StateService } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-feature';
import { defaultData, KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { combineLatest, Observable } from 'rxjs';
import { filter, map, pluck } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { SharedUserSettingsDataAccessStateService } from './shared-user-settings-data-access-state.service';

@Injectable({
  providedIn: 'root',
})
export class SharedGraphicalTakeoffSettingsStateService extends StateService {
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
  userSettings$: Observable<any>;

  constructor(
    private symbolPointsFacade: SymbolPointsFacade,
    private licenseFacade: LicenseFacade,
    private applicationSettingsFacade: ApplicationSettingsFacade,
    private sharedUserSettingsDataAccessStateService: SharedUserSettingsDataAccessStateService,
    private sharedUserSettingsFacade: SharedUserSettingsFacade
  ) {
    super();
    const environmentFeatures = environment.features;

    this.userSettings$ = combineLatest([
      this.sharedUserSettingsFacade.userSettings$,
      this.sharedUserSettingsDataAccessStateService.defaultKeyboardShortcuts$,
      this.sharedUserSettingsFacade.IsUserSettingsLoaded$,
    ]).pipe(
      filter(([userSettings, defaultShortcuts, isLoaded]) => isLoaded),
      map(([userSettings, defaultShortcuts, isLoaded]) => {
        let settings: any;
        if (userSettings) {
          const keyboardShortcuts: KeyboardShortcuts = { ...defaultShortcuts };
          if (userSettings.keyboardShortcuts) {
            Object.keys(keyboardShortcuts).forEach((key) => {
              const keyboardShortcut = userSettings.keyboardShortcuts[key];
              if (keyboardShortcut) {
                keyboardShortcuts[key] = keyboardShortcut;
              }
            });
          }

          settings = {
            ...userSettings,
            canvasSettings: {
              ...userSettings.canvasSettings,
              verticalLength: !!userSettings.canvasSettings?.verticalLength
                ? userSettings.canvasSettings.verticalLength
                : defaultData.canvasSettings.verticalLength,
              showSegmentLength:
                userSettings.canvasSettings?.showSegmentLength ?? defaultData.canvasSettings.showSegmentLength,
              showVerticalLength:
                userSettings.canvasSettings?.showVerticalLength ?? defaultData.canvasSettings.showVerticalLength,
              showPointText: userSettings.canvasSettings?.showPointText ?? defaultData.canvasSettings.showPointText,
              adderValue: userSettings.canvasSettings?.adderValue ?? defaultData.canvasSettings.adderValue,
              showOutline: userSettings.canvasSettings?.showOutline ?? defaultData.canvasSettings.showOutline,
              outlineColor: userSettings.canvasSettings?.outlineColor ?? defaultData.canvasSettings.outlineColor,
              strokeWidth: userSettings.canvasSettings?.strokeWidth ?? defaultData.canvasSettings.strokeWidth,
              polarSettings: userSettings.canvasSettings?.polarSettings ?? defaultData.canvasSettings.polarSettings,
            },
            keyboardShortcuts,
            performanceSettings: {
              ...userSettings.performanceSettings,
              performanceLevel:
                userSettings.performanceSettings?.performanceLevel ?? defaultData.performanceSettings.performanceLevel,
              useCaching: userSettings.performanceSettings?.useCaching ?? defaultData.performanceSettings.useCaching,
              isSkip: userSettings.performanceSettings?.isSkip ?? defaultData.performanceSettings.isSkip,
              isKeepCaching:
                userSettings.performanceSettings?.isKeepCaching ?? defaultData.performanceSettings.isKeepCaching,
              cacheDuration:
                userSettings.performanceSettings?.cacheDuration ?? defaultData.performanceSettings.cacheDuration,
            },
          };
        }
        const result = settings ?? { ...defaultData, keyboardShortcuts: defaultShortcuts };
        return result;
      })
    );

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

  public saveUserSettings(settings) {
    this.sharedUserSettingsFacade.saveUserSettings(settings);
  }

  updateUserSettings(propertyPath: string, data: any) {
    this.sharedUserSettingsFacade.updateUserSettings(propertyPath, data);
  }
}

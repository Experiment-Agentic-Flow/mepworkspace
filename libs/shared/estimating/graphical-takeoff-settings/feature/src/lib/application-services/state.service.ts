import { MeasurementUnits } from '@hcworkspace/data-models/estimate-models';
import { KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract allSymbolPoints$: Observable<any>;
  abstract selectedSymbolPointIds$: Observable<any>;
  abstract enableAddersElevationFeature$: Observable<boolean>;
  abstract enableShowOnDrawingFeature$: Observable<boolean>;
  abstract enablePolarModeSettingsfeature$: Observable<boolean>;
  abstract enableSymbolPointsFeature$: Observable<boolean>;
  abstract enableStylesFeature$: Observable<boolean>;
  abstract enablePerformanceFeature$: Observable<boolean>;
  abstract enableKeyboardShortcutsFeature$: Observable<boolean>;
  abstract defaultKeyboardShortcuts$: Observable<KeyboardShortcuts>;
  abstract enableSelectionOutlineFeature$: Observable<boolean>;
  abstract loadAllSymbolPoints();
  abstract loadSelectedSymbolPointIds();
  abstract updateSelectedSymbolPointIds(selectedSymbolPointIds);
  abstract isEUContent$: Observable<boolean>;
  abstract setDefaultMeasurementUnits(units);
  abstract defaultMeasurementUnits$: Observable<MeasurementUnits>;

  abstract userSettings$: Observable<any>;

  abstract saveUserSettings(settings);
  abstract updateUserSettings(propertyPath: string, data: any);
}

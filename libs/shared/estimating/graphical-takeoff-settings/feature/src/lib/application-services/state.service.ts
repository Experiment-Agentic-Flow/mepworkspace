import { KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SymbolPoint } from '@hcworkspace/shared/estimating/symbol-points/model';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract allSymbolPoints$: Observable<SymbolPoint[]>;
  abstract selectedSymbolPointIds$: Observable<string[]>;
  abstract enableAddersElevationFeature$: Observable<boolean>;
  abstract enableSymbolPointsFeature$: Observable<boolean>;
  abstract enableCustomSymbolPointsFeature$: Observable<boolean>;
  abstract defaultKeyboardShortcuts$: Observable<KeyboardShortcuts>;
  abstract loadAllSymbolPoints();
  abstract loadSelectedSymbolPointIds();
  abstract updateSelectedSymbolPointIds(selectedSymbolPointIds);
  abstract isEUContent$: Observable<boolean>;

  abstract userSettings$: Observable<any>;

  abstract saveUserSettings(settings);
  abstract updateUserSettings(propertyPath: string, data: any);

  abstract selectedCompanySymbolPointIds$: Observable<string[]>;
  abstract selectedCompanyDefaultSymbolPointIds$: Observable<string[]>;
  abstract saveCompanySelectedSymbolPointIds(selectedSymbolPointIds: string[], areDefaultSymbolPointIds: boolean);
}

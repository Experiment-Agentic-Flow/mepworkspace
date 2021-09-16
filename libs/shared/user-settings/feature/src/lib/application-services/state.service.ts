import { MeasurementUnits } from "@hcworkspace/data-models/estimate-models";
import { Observable } from "rxjs";

export abstract class StateService {
    abstract allSymbolPoints$: Observable<any>;
    abstract selectedSymbolPointIds$: Observable<any>;
    abstract enableNewScalesFeature$: Observable<boolean>;
    abstract enableAddersElevationFeature$: Observable<boolean>;
    abstract enableShowOnDrawingFeature$: Observable<boolean>;
    abstract enablePolarModeSettingsfeature$: Observable<boolean>;
    abstract enableSymbolPointsFeature$ : Observable<boolean>;
    abstract enableStylesFeature$ : Observable<boolean>;
    abstract loadAllSymbolPoints();
    abstract loadSelectedSymbolPointIds();
    abstract updateSelectedSymbolPointIds(selectedSymbolPointIds);
    abstract isUkLicense$: Observable<boolean>;
    abstract isCHLicense$: Observable<boolean>;
    abstract setDefaultMeasurementUnits(units);
    abstract defaultMeasurementUnits$: Observable<MeasurementUnits>
}

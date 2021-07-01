import { CanvasSettings, PolarSettings } from "@hcworkspace/data-models/estimate-models";
import { Observable } from "rxjs";

export abstract class StateService {
  abstract allCategories$: Observable<string[]>;
  abstract isScalesLoading$: Observable<boolean>;
  abstract scales$;
  abstract loadScales();
}

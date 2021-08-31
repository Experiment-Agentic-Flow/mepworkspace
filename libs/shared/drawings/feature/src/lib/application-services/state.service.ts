import { Observable } from "rxjs";
import { Drawing, Scale } from "@hcworkspace/shared/drawings/data-access";

export abstract class StateService {
    abstract lcFeatures$: Observable<boolean>;
    abstract enableMultiSelection$: Observable<boolean>;
    abstract allScales$: Observable<Scale[]>;
    abstract activeDrawingScale$: Observable<Scale>; //CHANGE
    abstract allNewScales$: Observable<Scale[]>;
  //  abstract allCalibratedScales$: Observable<Scale[]>;
    abstract selectedDrawing$: Observable<Drawing>;
    abstract enableNewScales$: Observable<boolean>;
    abstract enableReordering$: Observable<boolean>;
    abstract userId$: Observable<string>;
    abstract canDeleteDrawing(id: string): Observable<boolean>;
    abstract updateAnnotationsScale(drawingId: string, scaleMultiplier: number);
    abstract updateEstimateItemsScale(drawingId: string, scaleMultiplierRatio: number);
}
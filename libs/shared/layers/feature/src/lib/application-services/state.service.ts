import { Style } from "@hcworkspace/data-models/estimate-models";
import { Observable } from "rxjs";

export abstract class StateService {
 abstract featureLayers$: Observable<boolean>;
 abstract styles$: Observable<Style[]>;
 abstract selectedAnnotationLayerId$: Observable<string>;
 abstract selectedAnnotationLayerChanged(layerId: string);
}

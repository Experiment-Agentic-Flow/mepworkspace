import { Observable, Subject } from "rxjs";

export abstract class StateService {
 abstract featureLayers$: Observable<boolean>;
 abstract toggleManageLayerSlider: Subject<boolean>;
}

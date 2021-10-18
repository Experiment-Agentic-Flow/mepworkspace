import { Observable, BehaviorSubject } from "rxjs";

export abstract class StateService {
 abstract featureLayers$: Observable<boolean>;
 abstract toggleManageLayerSlider$: BehaviorSubject<boolean>;
}

import { Observable } from "rxjs";

export abstract class StateService {
 abstract featureLayers$: Observable<boolean>;
}

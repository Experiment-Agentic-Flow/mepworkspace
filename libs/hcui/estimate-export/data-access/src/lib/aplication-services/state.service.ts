import { Observable } from "rxjs";

export abstract class StateService {
  abstract allDrawings$: Observable<any>;
}

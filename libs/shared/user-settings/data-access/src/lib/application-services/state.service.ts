import { Observable } from "rxjs";

export abstract class StateService {
  abstract defaultKeyboardShortcuts$: Observable<any>;
}

import { Observable } from "rxjs";

export abstract class CloseoutStateService{
  abstract hideSystems$: Observable<boolean>;
}

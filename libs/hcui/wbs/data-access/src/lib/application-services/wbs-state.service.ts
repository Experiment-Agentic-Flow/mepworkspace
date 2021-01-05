import { Observable } from "rxjs";

export abstract class WbsStateService {
    abstract accessToken$: Observable<string>;
  }
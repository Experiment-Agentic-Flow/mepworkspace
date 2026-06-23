import { Observable } from "rxjs";

export abstract class SharedApi {
  abstract showModal$: Observable<boolean>;

  abstract showModal(): void;
  abstract hideModal(): void;
}
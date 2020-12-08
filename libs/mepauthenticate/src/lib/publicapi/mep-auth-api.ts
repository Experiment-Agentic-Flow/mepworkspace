import { Observable } from 'rxjs';

export abstract class MepAuthApi {
  abstract validAuthentication$: Observable<boolean>;

  abstract login(code: string, productId: string);
}

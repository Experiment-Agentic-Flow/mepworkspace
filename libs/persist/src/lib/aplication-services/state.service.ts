import { Observable } from 'rxjs';

export abstract class StateService {
  abstract createCustomer(name: string): Observable<string>;
}

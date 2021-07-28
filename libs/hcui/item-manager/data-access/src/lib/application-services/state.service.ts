import { Observable } from 'rxjs';

export abstract class StateService { 
  abstract getLuckinsItemDetails(itemId): Observable<any>;
}

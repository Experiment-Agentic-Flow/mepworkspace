import { Observable } from 'rxjs';

export abstract class StateService {
  abstract getSummary(estimateId: string): Observable<any>;
}

import { Observable } from 'rxjs';

export abstract class SummaryApi {
  abstract getSummary(estimateId: string): Observable<any>;
}

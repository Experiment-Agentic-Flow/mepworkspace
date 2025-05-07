import { Observable } from 'rxjs';
import {
  CloseoutState
} from '@hcworkspace/hcui/closeout/data-access';

export abstract class SummaryApi {
  abstract getSummary(estimateId: string): Observable<any>;
}
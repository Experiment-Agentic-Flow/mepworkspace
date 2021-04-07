import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { Drawing } from '@hcworkspace/hcui/drawings/data-access';
import { TakeoffSummary } from '@hcworkspace/hcui/summary/data-access';
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';

export abstract class StateService {
  abstract allDrawings$: Observable<Drawing[]>;
  abstract closeoutState$: Observable<CloseoutState>;
  abstract getSummaryWithDrawings(drawingList: Drawing[], estimate: Estimate): Observable<TakeoffSummary>;
  abstract getSummary(estimateId: string, rollUpKeys: string[]): Observable<any>;
}

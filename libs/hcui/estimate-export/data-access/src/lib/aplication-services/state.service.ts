import { CloseoutState } from '@hcworkspace/hcui/closeout/data-access';
import { Observable } from 'rxjs';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { TakeoffSummary } from '@hcworkspace/hcui/summary/data-access';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';

export abstract class StateService {
  abstract allDrawings$: Observable<Drawing[]>;
  abstract closeoutState$: Observable<CloseoutState>;
  abstract featureImproveFinalPricing$: Observable<boolean>;
  abstract loadedSub$: Observable<boolean>;
  abstract loadedEquipment$: Observable<boolean>;
  abstract loadedGeneralExpense$: Observable<boolean>;
  abstract selectedProject$: Observable<ProjectResponse>;
  abstract getSummaryWithDrawings(drawingList: Drawing[], estimate: Estimate): Observable<TakeoffSummary>;
  abstract getSummary(estimateId: string): Observable<any>;
  abstract loadSubcontractors();
  abstract loadEquipment();
  abstract loadGeneralExpense();
}

import { WbsTreeFilter } from '@hcworkspace/data-models/estimate-models';
import { WbsReferenceData } from '@hcworkspace/hcui/wbs/data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract featureProWBS$: Observable<boolean>;
  abstract featureProFixedWBS$: Observable<boolean>;
  abstract getReferenceDataByFilter(wbsTreeFilter: WbsTreeFilter): Observable<WbsReferenceData[]>;
}
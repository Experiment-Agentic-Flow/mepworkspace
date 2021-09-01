import { WbsTreeFilter } from '@hcworkspace/data-models/estimate-models';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract getReferenceDataByFilter(wbsTreeFilter: WbsTreeFilter): Observable<any[]>;
}
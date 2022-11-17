import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract featureBetaTesting$: Observable<boolean>;
  abstract aptrinsicService: AptrinsicService;
}

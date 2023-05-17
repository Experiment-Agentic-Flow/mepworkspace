import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import {
  DiscriminatorIndustry,
} from '@hcworkspace/shared/application-settings/model';

export interface StateService {
  isIndustrySelectionEnabled?: boolean;
  preSelectedIndustries?: DiscriminatorIndustry[];
}

export abstract class StateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract hvacIndustryEnabled$: Observable<boolean>;
}

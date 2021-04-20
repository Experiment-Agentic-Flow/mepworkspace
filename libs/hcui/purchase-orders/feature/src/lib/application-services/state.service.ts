import { Contact } from '@hcworkspace/shared/contacts/data-access';
import { Site } from '@hcworkspace/shared/sites/data-access';
import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isfeatureContractManagement$: Observable<boolean>;
  abstract sites$: Observable<Site[]>;
  abstract contacts$: Observable<Contact[]>;

}

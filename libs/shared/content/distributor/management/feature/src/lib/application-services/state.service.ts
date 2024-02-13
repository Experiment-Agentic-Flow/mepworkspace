import { Observable } from 'rxjs';

export abstract class StateService {
  abstract companyName$: Observable<string>;

  abstract countryCode$: Observable<string>;

  abstract requestSupplierFromAddress: string;
  abstract requestSupplierFromName: string;
  abstract requestSupplierToAddress: string;
  abstract requestSupplierToName: string;

  abstract showRelationsAdditionalColumns$: Observable<boolean>;
  abstract isSendToERPEnabled$: Observable<boolean>;
}

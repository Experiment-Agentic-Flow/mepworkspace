import { Observable } from 'rxjs';

export abstract class StateService {
  abstract isRecommendDistributorsVisible$: Observable<boolean>;
  abstract companyName$: Observable<string>;

  abstract requestSupplierFromAddress: string;
  abstract requestSupplierFromName: string;
  abstract requestSupplierToAddress: string;
  abstract requestSupplierToName: string;
}

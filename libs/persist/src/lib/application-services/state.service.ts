import { Observable } from 'rxjs';

export abstract class StateService {
  abstract createLuckinsCustomer(name: string): Observable<string>;
  abstract createContractManagementDb(): Observable<boolean>;
}

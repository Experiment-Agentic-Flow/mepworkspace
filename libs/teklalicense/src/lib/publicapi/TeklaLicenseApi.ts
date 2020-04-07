import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/teklalicense';

export abstract class  TeklaLicenseApi {
  abstract selectedCustomer$: Observable<Customer>;
  abstract loaded$: Observable<boolean>;
  abstract licenseLoaded$: Observable<boolean>;
  abstract validAuthentication$: Observable<boolean>;
  abstract customer$:  Observable<Customer>;
  abstract customerSelected$: Observable<boolean>;
  abstract sessionAcquired$: Observable<boolean>;
  abstract validationComplete$: Observable<boolean>;
  abstract licenseValid$: Observable<boolean>;
  abstract customerClaimAcquired$: Observable<boolean>;
  abstract selectCustomer(customer: Customer);
  abstract selectCurrentCustomer(customer: Customer);
  abstract loadAll();
  abstract getSession();
  abstract validate();
  abstract clearSession();
}

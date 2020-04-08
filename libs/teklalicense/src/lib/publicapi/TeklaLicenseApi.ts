import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/teklalicense';

export abstract class  TeklaLicenseApi {
  abstract selectedCustomer$: Observable<Customer>;
  abstract customerLoaded$: Observable<boolean>;
  abstract licenseLoaded$: Observable<boolean>;
  abstract validAuthentication$: Observable<boolean>;
  abstract customer$:  Observable<Customer>;
  abstract customerSelected$: Observable<boolean>;
  abstract sessionAcquired$: Observable<boolean>;
  abstract activationComplete$: Observable<boolean>;
  abstract licenseActive$: Observable<boolean>;
  abstract customerClaimAcquired$: Observable<boolean>;
  abstract selectCustomer(customer: Customer);
  abstract selectCurrentCustomer(customer: Customer);
  abstract customerLoadAll();
  abstract getSession();
  abstract licenseActivation();
  abstract clearSession();
}

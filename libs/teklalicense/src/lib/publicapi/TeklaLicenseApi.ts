import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/teklalicense';

export abstract class  TeklaLicenseApi {
  abstract customerLoaded$: Observable<boolean>;
  abstract licenseLoaded$: Observable<boolean>;
  abstract validAuthentication$: Observable<boolean>;
  abstract customer$:  Observable<Customer>;
  abstract sessionAcquired$: Observable<boolean>;
  abstract activationComplete$: Observable<boolean>;
  abstract licenseActive$: Observable<boolean>;
  abstract customerClaimAcquired$: Observable<boolean>;
  abstract customerError$: Observable<boolean>;
  abstract addCustomerClaim(customer: Customer);
  abstract customerLoadAll();
  abstract getSession();
  abstract licenseActivation();
  abstract clearSession();
}

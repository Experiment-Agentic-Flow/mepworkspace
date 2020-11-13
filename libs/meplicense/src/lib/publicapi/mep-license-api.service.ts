import { Observable } from 'rxjs';
import { Customer } from '@hcworkspace/data-models/estimate-models';

export abstract class  MepLicenseApi {
  abstract allCustomer$: Observable<Customer[]>;
  abstract selectedCustomer$: Observable<Customer>;
  abstract customerCount$: Observable<number>;
  abstract loaded$: Observable<boolean>;
  abstract licenseLoaded$: Observable<boolean>;
  abstract validAuthentication$: Observable<boolean>;
  abstract customer$:  Observable<Customer>;
  abstract customerSelected$: Observable<boolean>;
  abstract flagsByGroupLoaded$: Observable<boolean>;
  abstract sessionAcquired$: Observable<boolean>;
  abstract licenseCheckedOut$: Observable<boolean>;
  abstract validationComplete$: Observable<boolean>;
  abstract licenseValid$: Observable<boolean>;
  abstract customerClaimAcquired$: Observable<boolean>;
  abstract trialExpired$: Observable<boolean>;
  abstract isValidRegion$: Observable<boolean>;
  abstract showCustomerSelection$: Observable<boolean>;
  abstract isTermsAccepted$: Observable<boolean>;

  abstract selectCustomer(customer: Customer);
  abstract selectCurrentCustomer(customer: Customer);
  abstract requestTrial();
  abstract loadCustomerList();
  abstract fetchInitialFeatureFlags();
  abstract getSession();
  abstract validate();
  abstract checkout(customerSku: string);
  abstract clearSession();
  abstract sameCustomerSelection();
  abstract newCustomerSelection(customer: Customer);
  abstract logout();
}

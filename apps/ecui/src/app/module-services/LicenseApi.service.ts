import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { LicenseApi, Customer } from "@hcworkspace/ecui/meplicense";
import { LicenseFacade, CustomerFacade } from "@hcworkspace/ecui/twine-persist";
import { AuthFacade } from "@hcworkspace/ecui/twine-persist";

@Injectable({ providedIn: 'root' })
export class LicenseApiService extends LicenseApi {

  customerLoaded$: Observable<boolean>;
  validAuthentication$: Observable<boolean>;
  customer$: Observable<Customer>;
  sessionAcquired$: Observable<boolean>;
  activationComplete$: Observable<boolean>;
  customerClaimAcquired$: Observable<boolean>;
  licenseActive$: Observable<boolean>;
  licenseLoaded$: Observable<boolean>;
  customerError$: Observable<number>;

  constructor(private licenseFacade: LicenseFacade, private customerFacade: CustomerFacade, private authFacade: AuthFacade) {
  super();
    this.customerLoaded$ = customerFacade.loaded$;
    this.validAuthentication$ = authFacade.validAuthentication$;
    this.customer$ = customerFacade.customer$;
    this.customerError$ = customerFacade.error$;
    this.sessionAcquired$ = authFacade.sessionAcquired$;
    this.activationComplete$ = licenseFacade.activationComplete$;
    this.licenseActive$ = licenseFacade.licenseActive$
    this.customerClaimAcquired$ = licenseFacade.customerClaimAcquired$;
    this.licenseLoaded$ = licenseFacade.loaded$;
  }

  addCustomerClaim(customer: Customer) {
    this.customerFacade.addCustomerClaim(customer)
  }

  customerLoadAll() {
    this.customerFacade.loadAll();
  }

  getSession() {
    this.authFacade.getSession();
  }

  licenseActivation() {
    this.licenseFacade.activate();
  }

  clearSession() {
    this.authFacade.clearSession();
  }
}

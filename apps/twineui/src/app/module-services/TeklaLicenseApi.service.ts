import { Injectable } from "@angular/core";
import { Observable } from 'rxjs';
import { TeklaLicenseApi, Customer } from "@hcworkspace/teklalicense";
import { LicenseFacade, CustomerFacade } from "@hcworkspace/twine-persist";
import { AuthFacade } from "@hcworkspace/persist";

@Injectable({ providedIn: 'root' })
export class TeklaLicenseApiService extends TeklaLicenseApi {

  selectedCustomer$: Observable<Customer>;
  loaded$: Observable<boolean>;
  validAuthentication$: Observable<boolean>;
  customer$: Observable<Customer>;
  customerSelected$: Observable<boolean>;
  sessionAcquired$: Observable<boolean>;
  validationComplete$: Observable<boolean>;
  customerClaimAcquired$: Observable<boolean>;
  licenseValid$: Observable<boolean>;
  licenseLoaded$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade, private customerFacade: CustomerFacade, private authFacade: AuthFacade) {
    super();
    this.selectedCustomer$ = customerFacade.selectedCustomer$;
    this.loaded$ = customerFacade.loaded$;
    this.validAuthentication$ = authFacade.validAuthentication$;
    this.customer$ = customerFacade.customer$;
    this.customerSelected$ = customerFacade.customerSelected$;
    this.sessionAcquired$ = authFacade.sessionAcquired$;
    this.validationComplete$ = licenseFacade.validationComplete$;
    this.licenseValid$ = licenseFacade.licenseValid$
    this.customerClaimAcquired$ = licenseFacade.customerClaimAcquired$;
    this.licenseLoaded$ = licenseFacade.loaded$;
  }

  selectCustomer(customer: Customer) {
    this.customerFacade.selectCustomer(customer)
  }

  selectCurrentCustomer(customer: Customer) {
    this.customerFacade.selectCurrentCustomer(customer);
  }

  loadAll() {
    this.customerFacade.loadAll();
  }

  getSession() {
    this.authFacade.getSession();
  }

  validate() {
    this.licenseFacade.validate();
  }

  clearSession() {
    this.authFacade.clearSession();
  }
}

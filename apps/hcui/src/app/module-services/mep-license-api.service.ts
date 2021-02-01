import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade, CustomerFacade } from '@hcworkspace/persist';
import { MepLicenseApi } from '@hcworkspace/meplicense';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { TermsOfServiceFacade } from '@hcworkspace/shared/terms-of-service/data-access';
import { MepAuthenticateFacade } from '@hcworkspace/shared/mep-authenticate/data-access';

@Injectable({ providedIn: 'root' })
export class MepLicenseApiService extends MepLicenseApi {
  allCustomer$: Observable<Customer[]>;
  selectedCustomer$: Observable<Customer>;
  customerCount$: Observable<number>;
  loaded$: Observable<boolean>;
  validAuthentication$: Observable<boolean>;
  customer$: Observable<Customer>;
  customerSelected$: Observable<boolean>;
  flagsByGroupLoaded$: Observable<boolean>;
  sessionAcquired$: Observable<boolean>;
  licenseCheckedOut$: Observable<boolean>;
  validationComplete$: Observable<boolean>;
  customerClaimAcquired$: Observable<boolean>;
  licenseValid$: Observable<boolean>;
  trialExpired$: Observable<boolean>;
  licenseLoaded$: Observable<boolean>;
  isValidRegion$: Observable<boolean>;
  showCustomerSelection$: Observable<boolean>;
  isTermsAccepted$: Observable<boolean>;

  constructor(
    private licenseFacade: LicenseFacade,
    private customerFacade: CustomerFacade,
    private mepAuthenticationFacade: MepAuthenticateFacade,
    private appSettingsFacade: ApplicationSettingsFacade,
    private termsOfServiceFacade: TermsOfServiceFacade
  ) {
    super();
    this.allCustomer$ = customerFacade.allCustomer$;
    this.selectedCustomer$ = customerFacade.selectedCustomer$;
    this.customerCount$ = customerFacade.customerCount$;
    this.loaded$ = customerFacade.loaded$;
    this.validAuthentication$ = this.mepAuthenticationFacade.validAuthentication$;
    this.customer$ = customerFacade.customer$;
    this.customerSelected$ = customerFacade.customerSelected$;
    this.flagsByGroupLoaded$ = licenseFacade.flagsByGroupLoaded$;
    this.sessionAcquired$ = this.mepAuthenticationFacade.sessionAcquired$;
    this.licenseCheckedOut$ = licenseFacade.licenseCheckedOut$;
    this.validationComplete$ = licenseFacade.validationComplete$;
    this.licenseValid$ = licenseFacade.licenseValid$;
    this.customerClaimAcquired$ = licenseFacade.customerClaimAcquired$;
    this.trialExpired$ = licenseFacade.trialExpired$;
    this.licenseLoaded$ = licenseFacade.loaded$;
    this.isValidRegion$ = this.appSettingsFacade.isValidRegion$;
    this.showCustomerSelection$ = customerFacade.showCustomerSelection$;
    this.isTermsAccepted$ = this.termsOfServiceFacade.isTermsAccepted$;
  }

  selectCustomer(customer: Customer) {
    this.customerFacade.selectCustomer(customer);
  }

  selectCurrentCustomer(customer: Customer) {
    this.customerFacade.selectCurrentCustomer(customer);
  }

  requestTrial() {
    this.licenseFacade.requestTrial();
  }

  loadCustomerList() {
    this.customerFacade.loadAll();
  }

  fetchInitialFeatureFlags() {
    this.licenseFacade.fetchInitialFeatureFlags();
  }

  getSession() {
    this.mepAuthenticationFacade.getSession();
  }

  validate() {
    this.licenseFacade.validate();
  }

  checkout(customerSku: string) {
    this.licenseFacade.checkout(customerSku);
  }

  clearSession() {
    this.mepAuthenticationFacade.clearSession();
  }

  sameCustomerSelection() {
    this.licenseFacade.sameCustomerSelection();
  }

  newCustomerSelection(customer: Customer) {
    this.licenseFacade.newCustomerSelection(customer);
  }

  logout() {
    this.mepAuthenticationFacade.logout();
  }
}

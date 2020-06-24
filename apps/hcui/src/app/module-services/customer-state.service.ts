import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CustomerFacade, LicenseFacade } from "@hcworkspace/persist";
import { StateService } from "@hcworkspace/authenticate";
import { Customer, CompanySettings } from "@hcworkspace/data-models/estimate-models";

@Injectable({ providedIn: 'root' })
export class CustomerStateService extends StateService {
  selectedCustomer$: Observable<Customer>;
  companySettings$: Observable<CompanySettings>;
  showSwissRegion$: Observable<boolean>;

  constructor(private customerFacade: CustomerFacade, private licenseFacade: LicenseFacade) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    this.companySettings$ = this.customerFacade.companySettings$;
    this.showSwissRegion$ = this.licenseFacade.showSwissRegion$;
  }

  addCompanySettings(companySettings: CompanySettings) {
    this.customerFacade.addCompanySettings(companySettings);
  }

}

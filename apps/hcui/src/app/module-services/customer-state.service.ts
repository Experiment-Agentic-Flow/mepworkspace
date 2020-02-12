import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Customer, CompanySettings, CustomerFacade } from "@hcworkspace/persist";
import { StateService } from "@hcworkspace/authenticate";

@Injectable({ providedIn: 'root' })
export class CustomerStateService extends StateService {
  selectedCustomer$: Observable<Customer>;
  companySettings$: Observable<CompanySettings>;

  constructor(private customerFacade: CustomerFacade) {
    super();
    this.selectedCustomer$ = this.customerFacade.selectedCustomer$;
    this.companySettings$ = this.customerFacade.companySettings$;
  }

  addCompanySettings(companySettings: CompanySettings) {
    this.customerFacade.addCompanySettings(companySettings);
  }

}

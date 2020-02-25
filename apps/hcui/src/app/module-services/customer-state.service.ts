import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { CustomerFacade } from "@hcworkspace/persist";
import { StateService } from "@hcworkspace/authenticate";
import { Customer, CompanySettings } from "@hcworkspace/data-models/estimate-models";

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

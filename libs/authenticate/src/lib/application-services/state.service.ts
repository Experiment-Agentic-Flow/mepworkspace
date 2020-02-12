import { Observable } from "rxjs";
import { Customer, CompanySettings } from "@hcworkspace/persist";

export abstract class StateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract addCompanySettings(companySettings: CompanySettings);
}

import { Observable } from "rxjs";
import { Customer, CompanySettings } from "@hcworkspace/data-models/estimate-models";

export abstract class StateService {
  abstract selectedCustomer$: Observable<Customer>;
  abstract companySettings$: Observable<CompanySettings>;
  abstract addCompanySettings(companySettings: CompanySettings);
}

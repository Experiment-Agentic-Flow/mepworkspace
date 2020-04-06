import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
// import { Entitlement } from '../models/entitlement-model';
// import { TeklaLicenseConfigService } from '../config/TeklaLicenseConfigService';
// import { TeklaLicenseConfig } from '../config/TeklaLicenseConfig';
// import { License } from './../models/license-model';
// import { TrimbleLicense } from './../models/trimbleLicense-model';
import { Customer } from '@hcworkspace/data-models/estimate-models';
import { environment } from '../../../../../apps/twineui/src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TeklaLicenseService {
  public productSku: string;
  public queryString: string;

  constructor(private httpClient: HttpClient) {
    this.productSku = environment.productSKUs[0].sku;
  }

  getCustomers(): Observable<Customer[]> {
    return this.httpClient.get<Customer[]>(environment.licenseURI + '/customer/activations/' + this.productSku);
  }

  addCustomerClaim(): Observable<any> {
    return this.httpClient.post<any>(environment.licenseURI + '/tekla/license/addclaim?sku=' + this.productSku, null);
  }

  validateLicense(): Observable<any> {
    return this.httpClient.get<any>(environment.licenseURI + '/license/validate').pipe();
  }
}

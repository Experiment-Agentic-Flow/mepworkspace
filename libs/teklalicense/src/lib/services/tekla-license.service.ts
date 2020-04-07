import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../apps/twineui/src/environments/environment';
import { Customer, License } from '@hcworkspace/teklalicense';

@Injectable({
  providedIn: 'root'
})
export class TeklaLicenseService {
  public productSku: string;

  constructor(private httpClient: HttpClient) {
    this.productSku = environment.productSKUs[0].sku;
  }

  getCustomers(): Observable<Customer> {
    return this.httpClient.get<Customer>(environment.licenseURI + '/tekla/license/customerprofile');
  }

  addCustomerClaim(): Observable<any> {
    return this.httpClient.post<any>(environment.licenseURI + '/tekla/license/addclaim?sku=' + this.productSku, null);
  }

  activateLicense(): Observable<License> {
    return this.httpClient.get<License>(environment.licenseURI + '/tekla/license/activations?sku=' + this.productSku);
  }
}

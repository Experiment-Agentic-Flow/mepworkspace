import { RequestTrialPayload } from './../models/requestTrial-model';
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { Entitlement } from '../models/entitlement-model';
import { MepLicenseConfigService } from '../config/MepLicenseConfigService';
import { MepLicenseConfig } from '../config/MepLicenseConfig';
import { License } from './../models/license-model';
import { TrimbleLicense } from './../models/trimbleLicense-model';
import { Customer } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class RestLicenseService {
  public honeycombsku: string;
  public trialProductSku: string;
  public queryString: string;

  constructor(@Inject(MepLicenseConfigService) private env: MepLicenseConfig, private httpClient: HttpClient) {
    this.honeycombsku = this.env.productSKU;
    this.trialProductSku = this.env.trialproductSKU;

    const truEstSkus = {
      sku: this.env.productSKU,
      trialSku: this.env.trialproductSKU
    };
    const trimMetSkus = {
      sku: this.env.trimMetProductSKU,
      trialSku: this.env.trimMetTrialProductSKU
    };

    this.queryString = this.buildQuery(truEstSkus) + '&' + this.buildQuery(trimMetSkus);
  }

  getCustomers(): Observable<Customer[]> {
    return this.httpClient.get<Customer[]>(this.env.licenseURIv2 + `/customer/activations?${this.queryString}`);
  }

  saveCustomer(customer: Customer): Observable<Customer> {
    return this.httpClient.put<Customer>(this.env.licenseURI + '/customer', customer);
  }

  getEntitlements(customerid): Observable<Entitlement[]> {
    return this.httpClient.get<Entitlement[]>(this.env.licenseURI + '/customer/' + customerid + '/products');
  }

  getLicense(customerid, sku): Observable<License> {
    return this.httpClient.get<License>(this.env.licenseURI + '/license/' + customerid + '/product/' + sku);
  }

  deleteUserCustomer(customerId, email, adminEmail) {
    const data = { emails: email, adminEmails: adminEmail };

    return this.httpClient.post<null>(this.env.licenseURI + '/customer/' + customerId + '/users/remove', data);
  }

  addCustomerClaim(customerId: string, sku: string): Observable<any> {
    return this.httpClient.post<any>(this.env.licenseURIv2 + '/customer/addclaim/' + customerId + '?sku=' + sku, null);
  }

  checkoutLicense(sku: string): Observable<TrimbleLicense> {
    return this.httpClient.post<TrimbleLicense>(this.env.licenseURIv2 + '/license/' + sku, null);
  }

  validateLicense(): Observable<any> {
    return this.httpClient.get<any>(this.env.licenseURIv2 + '/license/validate').pipe();
  }

  requestTrial(): Observable<any> {
    const payload: RequestTrialPayload = { trialSku: this.trialProductSku };
    return this.httpClient.post<any>(this.env.licenseURIv2 + '/license/createtrial', payload);
  }

  buildQuery(skuList: any) {
    var parameters = [];
    for (var property in skuList) {
      if (skuList.hasOwnProperty(property)) {
        parameters.push(encodeURI(property + '=' + skuList[property]));
      }
    }
    return parameters.join('&');
  }
}

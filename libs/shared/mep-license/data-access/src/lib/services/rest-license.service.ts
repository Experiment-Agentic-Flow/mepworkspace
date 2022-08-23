import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { MepLicenseConfigService } from '../config/mep-license-config-service';
import { Customer } from '@hcworkspace/shared/mep-license/model';
import { License } from '@hcworkspace/shared/mep-license/model';
import { TrimbleLicense } from '@hcworkspace/shared/mep-license/model';
import { MepLicenseConfig } from '../config/mep-license.config';
import { map } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class RestLicenseService {
  public trialProductSku: string;
  public queryString: string;

  constructor(@Inject(MepLicenseConfigService) private env: MepLicenseConfig, private httpClient: HttpClient) {
    this.trialProductSku = this.env.trialproductSKUs[0].sku;

    this.queryString =
      this.buildQuery(this.env.productSKUs, 'sku') + '&' + this.buildQuery(this.env.trialproductSKUs, 'trialSku');
  }

  getCustomers(): Observable<Customer[]> {
    return this.httpClient.get<Customer[]>(this.env.licenseURIv2 + `/customer/activations?${this.queryString}`)
      .pipe(map((customers) => {
        if (customers) {
          const newCustomers = customers.map((customer) => this.mapCustomerResponseToCustomerModel(customer));
          return newCustomers;
        }
      }));
  }

  saveCustomer(customer: Customer): Observable<Customer> {
    return this.httpClient.put<Customer>(this.env.licenseURI + '/customer', customer);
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
    return this.httpClient.post<any>(this.env.licenseURIv2 + '/license/createtrial', {trialSku: this.trialProductSku});
  }

  updateAccessToken(oldAccessToken: string): Observable<any> {
    return this.httpClient
      .put(
        this.env.licenseURIv2 + '/license/updateToken',
        { oldAccessToken: oldAccessToken },
        { responseType: 'text' }
      )
  }

  buildQuery(skuList: any[], paramName: string) {
    const parameters = [];
    skuList.forEach((item) => {
      if (item.hasOwnProperty('sku')) {
        parameters.push(encodeURI(paramName + '=' + item.sku));
      }
    });

    return parameters.join('&');
  }

  mapCustomerResponseToCustomerModel(customer): Customer {
    return {
      accountId: customer.accountId,
      accountName: customer.accountName,
      featureOrSku: customer.sku,
      expiration: customer.expiration,
      uuid: customer.uuid
    }
  }
}

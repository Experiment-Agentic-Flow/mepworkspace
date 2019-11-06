import { RequestTrialPayload } from './../models/requestTrial-model';
import { Injectable, Inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { Entitlement } from '../models/entitlement-model';
import { MepLicenseConfigService } from '../config/MepLicenseConfigService';
import { MepLicenseConfig } from '../config/MepLicenseConfig';
import { Customer } from './../models/customer-model'
import { License } from './../models/license-model'
import { TrimbleLicense} from './../models/trimbleLicense-model'

@Injectable({
  providedIn: 'root'
})
export class RestLicenseService {
  
  public honeycombsku: string;
  public productSku: string;
  public trialProductSku: string;

  constructor(@Inject(MepLicenseConfigService) private env: MepLicenseConfig, private httpClient: HttpClient) {
    this.honeycombsku = this.env.productSKU;
    this.productSku = this.env.productSKUv2;
    this.trialProductSku = this.env.trialproductSKU;
  }

  getCustomers(): Observable<Customer[]> {
    return this.httpClient.get<Customer[]>(this.env.licenseURIv2 + `/customer/activations?sku=${this.productSku}&trialSku=${this.trialProductSku}`).pipe(
      // catchError(this.handleError('getCustomers', []))
    );
    
  }

  saveCustomer(customer: Customer): Observable<Customer> {
    return this.httpClient.put<Customer>(this.env.licenseURI + '/customer', customer).pipe(
      catchError(this.handleError('saveCustomer', null)
    ));
  }

  getEntitlements(customerid): Observable<Entitlement[]> {
    return this.httpClient.get<Entitlement[]>(this.env.licenseURI + '/customer/' + customerid + '/products').pipe(
      catchError(this.handleError('getEntitlements', []))
    );
  }

  getLicense(customerid, sku): Observable<License> {
    return this.httpClient.get<License>(this.env.licenseURI + '/license/' + customerid + '/product/' + sku).pipe(
      catchError(this.handleError('getLicense', null))
    );
  }

  deleteUserCustomer(customerId, email, adminEmail){
    const data = { 'emails': email, 'adminEmails': adminEmail };

    return this.httpClient.post<null>(this.env.licenseURI + '/customer/' + customerId + '/users/remove', data).pipe(
      catchError(this.handleError('getLicense', null))
    );
  }

  addCustomerClaim(customerId: string, sku: string): Observable<any> {
    return this.httpClient.post<any>(this.env.authenticationURIv2 + '/authentication/customer/' + customerId + '?sku=' + sku, null).pipe(
      catchError(this.handleError('addCustomerClaim', null))
    );
  }

  checkoutLicense(sku: string): Observable<TrimbleLicense> {
    return this.httpClient.post<TrimbleLicense>(this.env.licenseURIv2 + '/license/' + sku, null).pipe(
    );
  }

  validateLicense(): Observable<any> {
    return this.httpClient.get<any>(this.env.licenseURIv2 + '/license/validate').pipe(
      //catchError(this.handleError('validateLicense', null))
    );
  }

  requestTrial(): Observable<any> {
    const payload : RequestTrialPayload = {trialSku: this.trialProductSku}
    return this.httpClient.post<any>(this.env.licenseURIv2 + '/license/createtrial', payload ).pipe(
      //catchError(this.handleError('create trial', null))
    );

  }
  
  requestFeatureFlags(): Observable<string[]> {
    return this.httpClient.get<string[]>(this.env.featureFlagURI + '/flags/listavailable').pipe();
  }

  saveConfigureMaterialsandItemsSeed() {
    return this.httpClient.get(this.env.estimateURI + '/system/setupTenantSystems').pipe(
      //catchError(this.handleError('saveConfigureMaterialsandItemsSeed', null))
      );
  }


  /**
 * Handle Http operation that failed.
 * Let the app continue.
 * @param operation - name of the operation that failed
 * @param result - optional value to return as the observable result
 */
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {

      if (operation !== "validateLicense") {
        console.error(error); // log to console instead

        //this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
        // Let the app keep running by returning an empty result.
  
      }
      return of(result as T);
    };
  }
}



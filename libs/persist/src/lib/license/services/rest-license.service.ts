import { PersistConfigService } from './../../config/services/persist-config.service';
import { Injectable, Inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { of } from 'rxjs';
import { PersistConfig } from '../../config/models/PersistConfig';
import { Customer } from '../../+state/license/customer.reducer';
import { LogsFacade } from '@hcworkspace/logger';
import { Entitlement } from '../models/entitlement-model';
import { License, TrimbleLicense } from '../../+state/license/license.reducer';
import { ValidationError } from '../../+state/license/license.actions';

@Injectable({
  providedIn: 'root'
})
export class RestLicenseService {
  
  public honeycombsku: string;

  public productSku: string;
  public trialProductSku: string;

  constructor(@Inject(PersistConfigService) private env: PersistConfig, private httpClient: HttpClient, private logsFacade: LogsFacade) {
    this.honeycombsku = this.env.productSKU;
    this.productSku = this.env.productSKUv2;
    this.trialProductSku = this.env.trialproductSKU;
  }

  // getCustomers(): Observable<Customer[]> {
  //   return this.httpClient.get<Customer[]>(this.env.licenseURI + '/customer/list').pipe(
  //     catchError(this.handleError('getCustomers', []))
  //   );
  // }

  getCustomers(): Observable<Customer[]> {
    return this.httpClient.get<Customer[]>(this.env.licenseURIv2 + `/customer/activations?sku=${this.productSku}&trialSku=${this.trialProductSku}`).pipe(
      catchError(this.handleError('getCustomers', []))
    );
    
  }

  // addUserCustomer(customerId: string, email: string, adminEmail: string): Observable<User> {
  //   const data = { 'emails': email, 'adminEmails': adminEmail };
  //   return this.httpClient.post<null>(this.env.licenseURI + '/customer/' + customerId + '/users/add', data).pipe(
  //     catchError(this.handleError('addUserCustomer', null)
  //   ));
  // }

  // addUser(user: User): Observable<User> {
  //   return this.httpClient.put<User>(this.env.licenseURI + '/user', user).pipe(
  //     catchError(this.handleError('addUser', null)
  //   ));
  // }

  // getUsers(customerId: string): Observable<User[]> {
  //   return this.httpClient.get<User[]>(this.env.licenseURI + '/user/list/'+ customerId).pipe(
  //     catchError(this.handleError('getUsers', null)
  //   ));
  // }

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
      catchError(this.handleError('validateLicense', ValidationError))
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

        this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
        // Let the app keep running by returning an empty result.
  
      }
      return of(result as T);
    };
  }
}



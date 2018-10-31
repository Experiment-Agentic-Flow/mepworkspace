import { LicenseConfigService } from './../config/services/license-config.service';
import { Customer, User } from './../+state/customer.reducer';
import { Injectable, Inject } from '@angular/core';
import { catchError } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/toast';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { License } from '../+state/license.reducer';
import { of } from 'rxjs';
import { Entitlement } from '../+state/entitlement.reducer';
import { LicenseConfig } from '../config/models/LicenseConfig';

@Injectable()
export class RestLicenseService {

  
public honeycombsku: string;
public defaultLandingPage: string;

  constructor(@Inject(LicenseConfigService) private env: LicenseConfig, private httpClient: HttpClient, private toastService: ToastService) {
    this.honeycombsku = this.env.productSKU;
    this.defaultLandingPage = this.env.defaultLandingPage;
  }

  getCustomers(): Observable<Customer[]> {
    return this.httpClient.get<Customer[]>(this.env.licenseURI + '/customer/list').pipe(
      catchError(this.handleError('getCustomers', []))
    );

  }

  addUserCustomer(customerId: string, email: string, adminEmail: string): Observable<User> {
    const data = { 'emails': email, 'adminEmails': adminEmail };
    return this.httpClient.post<null>(this.env.licenseURI + '/customer/' + customerId + '/users/add', data).pipe(
      catchError(this.handleError('addUserCustomer', null)
     ));
  }

  addUser(user: User): Observable<User> {
    return this.httpClient.put<User>(this.env.licenseURI + '/user', user).pipe(
         catchError(this.handleError('addUser', null)
        ));
  }

  getUsers(customerId: string): Observable<User[]> {
    return this.httpClient.get<User[]>(this.env.licenseURI + '/user/list/'+ customerId).pipe(
         catchError(this.handleError('getUsers', null)
        ));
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

  addCustomerClaim(customerId: string): Observable<any> {
    console.log('adding a customer claim');
    return this.httpClient.post<any>(this.env.authenicationURI + '/customer/' + customerId, null).pipe(
      catchError(this.handleError('addCustomerClaim', null))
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

      // TODO: send the error to remote logging infrastructure
      console.error(error); // log to console instead

      // TODO: better job of transforming error for user consumption
      this.toastService.error(`${operation} failed: ${error.message}`);
      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }
}



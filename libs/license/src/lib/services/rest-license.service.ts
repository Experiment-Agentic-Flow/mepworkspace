import { Injectable, Inject } from '@angular/core';
import { catchError, map, tap } from 'rxjs/operators';
import { ToastService } from '@hcworkspace/toast';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { Customer } from '../+state/customer.reducer';
import { of } from 'rxjs';
import { Entitlement } from '../+state/entitlement.reducer';

@Injectable({
  providedIn: 'root'
})
export class RestLicenseService {
 
  constructor(private httpClient: HttpClient, private toastService: ToastService, @Inject('env') private env) { }

   getCustomers(): Observable<Customer[]> {
      return this.httpClient.get<Customer[]>(`${this.env.licenseURI}/customer/list`).pipe(
      catchError(this.handleError('getCustomers', []))
    );
  }

  getEntitlements(customerid): Observable<Entitlement[]> {
    return this.httpClient.get<Entitlement[]>(`${this.env.licenseURI}/customer/` + customerid + `/products`).pipe(
    catchError(this.handleError('getEntitlements', []))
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



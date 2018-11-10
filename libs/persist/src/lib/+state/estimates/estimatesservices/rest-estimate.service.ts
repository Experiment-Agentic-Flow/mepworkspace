import { ToastService } from '@hcworkspace/toast';
import { Injectable, Inject } from '@angular/core';
import { Estimate } from '../estimates/estimates.reducer';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { of } from 'rxjs';
import { EstimatesConfig } from '../../../config/models/EstimatesConfig'
import { EstimatesConfigService } from '../../../config/services/estimates-config.service';
@Injectable({
  providedIn: 'root'
})
export class RestEstimateService {

  constructor(private config: EstimatesConfig, private httpClient: HttpClient, private toastService: ToastService) { }

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>(this.config.estimateURI + '/estimate/list').pipe(
     
      catchError(this.handleError('getEstimates', []))
    );
  }

  createEstimate(estimate: Estimate): Observable<Estimate> {
   return this.httpClient.post<Estimate>(this.config.estimateURI + '/estimate',estimate).pipe(
     
    catchError(this.handleError('createEstimate', estimate))
  );
}

  deleteEstimate(estimateId: string): Observable<any> {
    return this.httpClient.delete(this.config.estimateURI + '/estimate/' + estimateId).pipe(
     
      catchError(this.handleError('deleteEstimate', null))
     );
  }

  saveEstimates(estimates: Estimate[]): Observable<Estimate[]> {
    return this.httpClient.put<Estimate[]>(this.config.estimateURI + '/estimate', estimates).pipe(
         catchError(this.handleError('saveEstimates', estimates)
        ));
  }

  /**
 * Handle Http operation that failed.
 * Let the app continue.
 * @param operation - name of the operation that failed
 * @param result - optional value to return as the observable result
 */
private handleError<T> (operation = 'operation', result?: T) {
  return (error: any): Observable<T> => {
 
    // TODO: send the error to remote logging infrastructure
    console.error(error); // log to console instead
 
    // TODO: better job of transforming error for user consumption
    this.toastService.error(`${operation} failed: ${error.message}`);
    // Let the app keep running by returning an empty result.
    return of(result as T);
  };
}

getUOMList() {
  return uomListOfValues;
}
}

export class UOMLookups {
  Name: string;
}
 
const  uomListOfValues: UOMLookups[] = [{
  'Name': 'Imperial (feet, inches)'
}, {

  'Name': 'Metric (centimeters, meters)'
}];
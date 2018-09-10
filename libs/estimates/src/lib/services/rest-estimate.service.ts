import { ToastService } from './../../../../toast/src/lib/services/toast.service';
import { Injectable } from '@angular/core';
import { Estimate } from '../+state/estimates.reducer';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { catchError, map, tap } from 'rxjs/operators';
import { of } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class RestEstimateService {

  constructor(private httpClient: HttpClient, private toastService: ToastService) { }

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>('http://localhost:49791/estimates/estimate/list').pipe(
     
      catchError(this.handleError('getEstimates', []))
    );
  }

  createEstimate(estimate: Estimate): Observable<Estimate> {
   return this.httpClient.post<Estimate>('http://localhost:49791/estimates/estimate',estimate);
  }

  deleteEstimate(string): Observable<any> {
    return this.httpClient.delete('http://localhost:49791/estimates/estimate/' + string);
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
}

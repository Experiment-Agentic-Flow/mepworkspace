import { Injectable } from '@angular/core';
import { DrawingsConfig } from '../config/drawings.config';
import { HttpClient } from '@angular/common/http';
import { EstimatesFacade } from '@hcworkspace/persist';
import { Observable, of } from 'rxjs';
import { Scale } from '../models/scale-model';
import { map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ScalesService {

  constructor(
    private config: DrawingsConfig,
    private httpClient: HttpClient
  ) { }

  getScalesForTenant() : Observable<Scale[]> {
    return this.httpClient.get<{ data: Scale[] }>(this.config.drawingsURI + "/takeoff/scale/list")
                          .pipe(map(response => response.data));
  }


  saveScale(scale: Scale): Observable<any> {
    return this.httpClient.put(this.config.drawingsURI+ '/takeoff/scale/', scale).pipe(
      catchError(this.handleError('saveScale', []))
    );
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
    //this.toastService.error(`${operation} failed: ${error.message}`);
    // Let the app keep running by returning an empty result.
    return of(result as T);
  };
}

}

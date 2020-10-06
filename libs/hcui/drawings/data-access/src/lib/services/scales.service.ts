import { Injectable } from '@angular/core';
import { DrawingsDataAccessConfig } from '../config/drawings-data-access.config';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Scale } from '../models/scale-model';
import { map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class ScalesService {
  constructor(
    private config: DrawingsDataAccessConfig,
    private httpClient: HttpClient
  ) { }

  getScalesForTenant(isMetric: boolean, selectedDrawingId: string) : Observable<Scale[]> {
    const url = `${this.config.drawingScalesURI}/scale/list/${isMetric}/${selectedDrawingId}`;
    return this.httpClient.get<Scale[]>(url)
    .pipe(
      catchError(this.handleError('getScales', []))
    );
  }


  saveScale(scale: Scale): Observable<any> {
    return this.httpClient.put(this.config.drawingScalesURI+ '/scale/', scale).pipe(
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

    // Let the app keep running by returning an empty result.
    return of(result as T);
  };
}

}

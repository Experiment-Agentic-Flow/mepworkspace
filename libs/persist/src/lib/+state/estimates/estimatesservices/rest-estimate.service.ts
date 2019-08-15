import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs/internal/Observable';
import { HttpClient } from '@angular/common/http';
import { catchError, map } from 'rxjs/operators';
import { of } from 'rxjs';
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { PersistConfig } from '../../../config/models/PersistConfig';

import { LogsFacade } from '@hcworkspace/logger';
import { Estimate, DuplicateEstimateViewModel } from '../estimates/models/estimate';

@Injectable({
  providedIn: 'root'
})

export class RestEstimateService {

  constructor(@Inject(PersistConfigService) private env: PersistConfig, private httpClient: HttpClient, private logsFacade: LogsFacade) { }

  getEstimates(): Observable<Estimate[]> {
    return this.httpClient.get<Estimate[]>(this.env.estimateURI + '/estimate/list');

    // devnote -- below error handling pattern not a good approach as it hides the error from the data persist layer.  in this case it causes
    // the data persist layer to believe the call succeeded and that the list of estimates should be empty
    // rethink this approach

    // return this.httpClient.get<Estimate[]>(this.env.estimateURI + '/estimate/list').pipe(
    //   catchError(this.handleError('getEstimates', []))
    // );
  }

  getEstimate(estimateId): Observable<Estimate> {
    return this.httpClient.get<Estimate>(`${this.env.estimateURI}/estimate/${estimateId}`);
  }

  getFirstDrawingForEstimate(estimateId: string) {
    return this.httpClient.get<[{ estimateId: string, thumbnailPath: string }]>(`${this.env.drawingsURI}/drawing/list/${estimateId}/1`).pipe(
      map(drawings => drawings.length > 0 ? drawings[0] : { estimateId, thumbnailPath: null })
    );
  }

  createEstimate(estimate: Estimate): Observable<Estimate> {
    console.log("create estimate");
    console.log(estimate);
    return this.httpClient.post<Estimate>(this.env.estimateURI + '/estimate', estimate).pipe(

      catchError(this.handleError('createEstimate', estimate))
    );
  }

  deleteEstimate(estimateId: string): Observable<boolean> {
    return this.httpClient.delete(this.env.estimateURI + '/estimate/' + estimateId).pipe(
      catchError(this.handleError('deleteEstimate', null))
    );
  }

  saveEstimates(estimates: Estimate[]): Observable<Estimate[]> {
    return this.httpClient.put<Estimate[]>(this.env.estimateURI + '/estimate', estimates).pipe(
      catchError(this.handleError('saveEstimates', estimates)
      ));
  }

  duplicateEstimate(estimate: DuplicateEstimateViewModel): Observable<Estimate> {
    return this.httpClient.post<Estimate>(this.env.estimateURI + '/estimate/duplicate', estimate);
    // don't catch the error let effects handle it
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
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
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

const uomListOfValues: UOMLookups[] = [{
  'Name': 'US customary units (feet, inches)'
}, {

  'Name': 'Metric (centimeters, meters)'
}];

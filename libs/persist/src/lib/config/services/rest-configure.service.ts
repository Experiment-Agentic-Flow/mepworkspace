import { ConfigureItemView } from './../../material/models/configureitem.model';
import { Injectable, Inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { catchError } from 'rxjs/operators';
import { PersistConfigService } from './persist-config.service';
import { PersistConfig } from '../models/PersistConfig';
import { Context } from '../../material/models/context.model';
import { LogsFacade } from '@hcworkspace/logger';


@Injectable({
  providedIn: 'root'
})
export class RestConfigureService {

  constructor(@Inject(PersistConfigService) private config: PersistConfig, private httpClient: HttpClient, private logsFacade: LogsFacade) {}

  saveConfigureMaterialsandItemsSeed() {
    return this.httpClient.get(this.config.estimateURI + '/system/setupTenantSystems').pipe(
      catchError(this.handleError('saveConfigureMaterialsandItemsSeed', null)
      ));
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
}

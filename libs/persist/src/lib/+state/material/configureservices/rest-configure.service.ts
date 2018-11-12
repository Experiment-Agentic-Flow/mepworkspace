
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Configure } from '../configure/configure.reducer'
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { PersistConfig } from '@hcworkspace/persist';
@Injectable({
  providedIn: 'root'
})
export class RestConfigureService {

  constructor(@Inject(PersistConfigService) private config: PersistConfig, private httpClient: HttpClient, private toastService: ToastService) {}
  
  getConfigures(estimateId: string): Observable<Configure[]> {
    return this.httpClient.get<Configure[]>(this.config.estimateURI + '/configure/listallconfigure/'+ estimateId).pipe(
      catchError(this.handleError('getConfigures', []))
    );

  }

  addConfigure(configure: Configure): Observable<Configure> {
    return this.httpClient.post<Configure>(this.config.estimateURI + '/configure', configure).pipe(
      catchError(this.handleError('addConfigure', configure)
     ));
    
  }

  deleteConfigure(id: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.config.estimateURI + '/configure/' + id).pipe(
      catchError(this.handleError('deleteConfigure', false))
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

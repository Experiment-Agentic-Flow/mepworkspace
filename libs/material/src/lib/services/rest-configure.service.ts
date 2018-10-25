
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { SystemMaterial } from '../models/systemmaterial.model';
import { EstimatesConfig } from '@hcworkspace/estimates';
import { of } from 'rxjs';
import { EstimatesConfigService } from '../config/services/estimates-config.service';
import { catchError } from 'rxjs/operators';
import { Configure } from '../models/configure.model';
@Injectable({
  providedIn: 'root'
})
export class RestConfigureService {

  constructor(@Inject(EstimatesConfigService) private env: EstimatesConfig, private httpClient: HttpClient, private toastService: ToastService) { }
  public GetConfigure: Configure[];
  // public SaveConfigure: Configure;

  initGetConfigure(data: Configure[]) {
    this.GetConfigure = data;
  }

  // initSaveConfigure(data: Configure) {
  //   this.SaveConfigure = data;
  // }

  getConfigures(): Observable<Configure[]> {
    return this.httpClient.get<Configure[]>(this.env.estimateURI + '/configure/listallconfigure').pipe(
      catchError(this.handleError('getConfigures', []))
    );

  }

  addConfigure(configure: Configure): Observable<Configure> {
    return this.httpClient.post<Configure>(this.env.estimateURI + '/configure', configure).pipe(
      catchError(this.handleError('addConfigure', configure)
     ));
  }

  deleteConfigure(id: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.env.estimateURI + '/configure/' + id).pipe(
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

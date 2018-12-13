
import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ConfigureMaterial } from '../configurematerial/configurematerial.reducer'
import { PersistConfigService } from '../../../config/services/persist-config.service';
import { PersistConfig } from '@hcworkspace/persist';
@Injectable({
  providedIn: 'root'
})
export class RestConfigureService {

  constructor(@Inject(PersistConfigService) private config: PersistConfig, private httpClient: HttpClient, private toastService: ToastService) {}
  
  getConfigureMaterials(estimateId: string): Observable<ConfigureMaterial[]> {
    return this.httpClient.get<ConfigureMaterial[]>(this.config.estimateURI + '/configurematerial/listallconfigurematerials/'+ estimateId).pipe(
      catchError(this.handleError('getConfigureMaterials', []))
    );

  }

  addConfigureMaterial(configure: ConfigureMaterial): Observable<ConfigureMaterial> {
    return this.httpClient.post<ConfigureMaterial>(this.config.estimateURI + '/configurematerial', configure).pipe(
      catchError(this.handleError('addConfigureMaterial', configure)
     ));  
  }

  deleteConfigureMaterial(id: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.config.estimateURI + '/configurematerial/' + id).pipe(
      catchError(this.handleError('deleteConfigureMaterial', false))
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

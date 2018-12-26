
import { Injectable, Inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { catchError } from 'rxjs/operators';
import { PersistConfigService } from './persist-config.service';
import { PersistConfig } from '../models/PersistConfig';
import { ConfigureMaterialView } from '../../+state/configurematerial/configurematerial.reducer';
import { ConfigureItemView } from '../../material/models/configureitem.model';
import { CustomItem, CreateCustomItemModel } from '@hcworkspace/persist';
 
@Injectable({
  providedIn: 'root'
})
export class RestConfigureService {
  
  constructor(@Inject(PersistConfigService) private config: PersistConfig, private httpClient: HttpClient, private toastService: ToastService) {}
  
  getConfigureMaterials(estimateId: string): Observable<ConfigureMaterialView[]> {
    return this.httpClient.get<ConfigureMaterialView[]>(this.config.estimateURI + '/configurematerial/listallconfigurematerials/'+ estimateId).pipe(
      catchError(this.handleError('getConfigureMaterials', []))
    );
  }

  addConfigureMaterial(configure: ConfigureMaterialView): Observable<ConfigureMaterialView> {
    return this.httpClient.post<ConfigureMaterialView>(this.config.estimateURI + '/configurematerial', configure).pipe(
      catchError(this.handleError('addConfigureMaterial', configure)
     ));  
  }

  saveConfigureMaterials(configurematerialviews: ConfigureMaterialView[]): Observable<ConfigureMaterialView[]> {
    return this.httpClient.put<ConfigureMaterialView[]>(this.config.estimateURI + '/configurematerial', configurematerialviews).pipe(
      catchError(this.handleError('saveConfigureMaterials', configurematerialviews)
      ));
  }

  saveConfigureItems(configureitemviews: ConfigureItemView[]): Observable<ConfigureItemView[]> {
    return this.httpClient.put<ConfigureItemView[]>(this.config.estimateURI + '/configureitem', configureitemviews).pipe(
      catchError(this.handleError('saveConfigureItems', configureitemviews)
      ));
  }

  deleteConfigureMaterial(id: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.config.estimateURI + '/configurematerial/' + id).pipe(
      catchError(this.handleError('deleteConfigureMaterial', false))
    );
  }

  addCustomItem(customItem: CustomItem, estimateId: string, materialJointId: string): Observable<ConfigureItemView> {
    const payload: CreateCustomItemModel = {
      estimateId: estimateId,
      materialJointId: materialJointId,
      itemName: customItem.name,
      laborHours: customItem.labor,
      unitPrice: customItem.price,
      size: customItem.size
    }
    return this.httpClient.post<ConfigureItemView>(this.config.estimateURI + '/addCustomItem', payload).pipe(
      catchError(this.handleError('addCustomItem', null))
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

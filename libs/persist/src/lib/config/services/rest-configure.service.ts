import { ConfigureItemView } from './../../material/models/configureitem.model';
import { Injectable, Inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { catchError } from 'rxjs/operators';
import { PersistConfigService } from './persist-config.service';
import { PersistConfig } from '../models/PersistConfig';
import { ConfigureMaterialView } from '../../+state/configurematerial/configurematerial.reducer';
import { Context } from '../../material/models/context.model';
import { CustomItem, CreateCustomItemModel } from '@hcworkspace/persist';
import { CreateCustomBDItemModel } from '../../ticksheet/models/custombditem-model';
 
@Injectable({
  providedIn: 'root'
})
export class RestConfigureService {
  
  constructor(@Inject(PersistConfigService) private config: PersistConfig, private httpClient: HttpClient, private toastService: ToastService) {}
  
  getConfigureMaterialsForEstimate(estimateId: string): Observable<ConfigureMaterialView[]> {
    return this.httpClient.get<ConfigureMaterialView[]>(this.config.estimateURI + '/configurematerial/listallconfigurematerials/'+ estimateId).pipe(
      catchError(this.handleError('getConfigureMaterialsForEstimate', []))
    );
  }

  getConfigureMaterialsByContext(context: string): Observable<ConfigureMaterialView[]> {
    return this.httpClient.get<ConfigureMaterialView[]>(this.config.estimateURI + '/configurematerial/listallconfigurematerialsbycontext/'+ context).pipe(
      catchError(this.handleError('getConfigureMaterialsByContext', []))
    );
  }

  addConfigureMaterial(configure: ConfigureMaterialView): Observable<ConfigureMaterialView> {
    return this.httpClient.post<ConfigureMaterialView>(this.config.estimateURI + '/configurematerial', configure).pipe(
      catchError(this.handleError('addConfigureMaterial', configure)
     ));  
  }

  saveConfigureMaterialsandItemsSeed(fromContextVal: string, toContextVal: string) {
    //fromContextVal should be "SEED" toContextVal should be "TENANT"
    const param: Context = { fromContext: fromContextVal, toContext: toContextVal};
 
    return this.httpClient.get(this.config.estimateURI + '/system/setupTenantSystems').pipe(
      catchError(this.handleError('saveConfigureMaterialsandItemsSeed', null)
      ));
  }

  deleteConfigureMaterial(id: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(this.config.estimateURI + '/configurematerial/' + id).pipe(
      catchError(this.handleError('deleteConfigureMaterial', false))
    );
  }

  // addCustomItem(customItem: CustomItem, estimateId: string, configureMaterialId: string, materialJointId: string): Observable<string> {
  //   const payload: CreateCustomItemModel = {
  //     estimateId: estimateId,
  //     // configureMaterialId: configureMaterialId,
  //     // materialJointId: materialJointId,
  //     itemName: customItem.name,
  //     laborHours: customItem.labor,
  //     unitPrice: customItem.price,
  //     size: customItem.size,
  //     shortDescription: customItem.shortDescription
  //   }
  //   return this.httpClient.post<string>(this.config.estimateURI + '/configureitem/addCustomItem', payload, {responseType: 'text' as 'json'}).pipe(
  //     catchError(this.handleError('addCustomItem', ''))
  //   );
  // }

  // addBDItem(fittingEntryId: string, estimateId: string, configureMaterialId: string, materialJointId: string): Observable<string> {
  //   const payload: CreateCustomBDItemModel = {
  //     fittingEntryId: fittingEntryId,
  //     estimateId: estimateId,
  //     configureMaterialId: configureMaterialId,
  //     materialJointId: materialJointId,
  //   }
  //   return this.httpClient.post<string>(this.config.estimateURI + '/configureitem/addcustombditem', payload, {responseType: 'text' as 'json'}).pipe(
  //     catchError(this.handleError('addBDItem', ''))
  //   );
  // }
    
  getConfigureItemsByContext(context: string): Observable<ConfigureItemView[]> {
    return this.httpClient.get<ConfigureItemView[]>(this.config.estimateURI + '/configureitem/listallconfigureitemsbycontext/'+ context).pipe(
      catchError(this.handleError('getConfigureItemsByContext', []))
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

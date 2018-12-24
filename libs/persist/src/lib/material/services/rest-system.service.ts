import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Material } from '../models/material.model';
import { Joint } from '../models/joint.model';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { ConfigureItemView } from '../../material/models/configureitem.model'
//import { ConfigureItemTenantView } from '../models/configureitemtenant.model';
import { PersistConfig } from '../../config/models/PersistConfig';
import { ConfigureMaterialView } from '@hcworkspace/persist';
@Injectable({
  providedIn: 'root'
})
export class RestSystemService {

  public ConfigureMaterialList: ConfigureMaterialView[];
  public Materials: Material[];
  public Joints: Joint[];

  constructor(@Inject(PersistConfigService) public config: PersistConfig, private httpClient: HttpClient, private toastService: ToastService) { }

  initSystemMaterials(data: ConfigureMaterialView[]) {
    this.ConfigureMaterialList = data;
  }

  initMaterials(data: Material[]) {
    this.Materials = data;
  }

  initJoints(data: Joint[]) {
    this.Joints = data;
  }


  getMaterials(): Observable<Material[]> {
    return this.httpClient.get<Material[]>(this.config.estimateURI + '/material/listallmaterials').pipe(
      catchError(this.handleError('getMaterials', null)
      ));
  }

  getJoints(): Observable<Joint[]> {
    return this.httpClient.get<Joint[]>(this.config.estimateURI + '/material/listalljoints').pipe(
      catchError(this.handleError('getJoints', null)
      ));
  }

  // getSystemMaterials(): Observable<SystemMaterialView[]> {
  //   return this.httpClient.get<SystemMaterialView[]>(this.config.estimateURI + '/material/listallsystematerials').pipe(
  //     catchError(this.handleError('getSystemMaterials', null)
  //     ));
  // }


  getConfigureMaterials(estimateId: string): Observable<ConfigureMaterialView[]> {
    return this.httpClient.get<ConfigureMaterialView[]>(this.config.estimateURI + '/configurematerial/listallconfigurematerials/' + estimateId).pipe(
      catchError(this.handleError('getConfigureMaterials', []))
    );
  }

  // addConfigureMaterial(configurematerialview: ConfigureMaterialView): Observable<ConfigureMaterialView> {
  //   return this.httpClient.post<ConfigureMaterialView>(this.config.estimateURI + '/configurematerial', configurematerialview).pipe(
  //     catchError(this.handleError('addConfigureMaterial', configurematerialview)
  //     ));
  // }

  

  // addConfigureMaterial(configure: ConfigureMaterialView): Observable<ConfigureMaterialView> {
  //   return this.httpClient.post<ConfigureMaterialView>(this.config.estimateURI + '/configurematerial', configure).pipe(
  //     catchError(this.handleError('addConfigureMaterial', configure)
  //    ));  
  // }


  addConfigureItem(configureItemView: ConfigureItemView): Observable<ConfigureItemView> {
    return this.httpClient.post<ConfigureItemView>(this.config.estimateURI + '/configureitem/saveconfigureitem', configureItemView).pipe(
      catchError(this.handleError('addConfigureItem', configureItemView)
      ));
  }

  // addConfigureItemTenant(configureItemTenantView: ConfigureItemTenantView): Observable<ConfigureItemTenantView> {
  //   return this.httpClient.post<ConfigureItemTenantView>(this.config.estimateURI + '/configureitem/saveconfigureitemtenant', configureItemTenantView).pipe(
  //     catchError(this.handleError('addConfigureItemTenant', configureItemTenantView)
  //    ));  
  // }


  getConfigureItems(estimateId: string): Observable<ConfigureItemView[]> {
    return this.httpClient.get<ConfigureItemView[]>(this.config.estimateURI + '/configureitem/listallconfigureitems/' + estimateId).pipe(
      catchError(this.handleError('getConfigureItems', null)
      ));
  }

  // getConfigureItemsTenant(): Observable<ConfigureItemTenantView[]> {
  //   return this.httpClient.get<ConfigureItemTenantView[]>(this.config.estimateURI + '/configureitem/listallconfigureitemstenant').pipe(
  //     catchError(this.handleError('getConfigureItemsTenant', null)
  //     ));
  // }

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



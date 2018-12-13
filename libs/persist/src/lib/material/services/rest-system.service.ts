import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Material } from '../models/material.model';
import { Joint } from '../models/joint.model';
import { SystemMaterialView } from '../models/systemmaterial.model';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { ConfigureItemView } from '../../material/models/configureitem.model'
//import { ConfigureItemTenantView } from '../models/configureitemtenant.model';
import { PersistConfig } from '../../config/models/PersistConfig';
@Injectable({
  providedIn: 'root'
})
export class RestSystemService {

  public SystemMaterialList: SystemMaterialView[];
  public Materials: Material[];
  public Joints: Joint[];

  constructor(@Inject(PersistConfigService)public config: PersistConfig, private httpClient: HttpClient, private toastService: ToastService) { }

  initSystemMaterials(data: SystemMaterialView[]) {
    this.SystemMaterialList = data;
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

  getSystemMaterials(): Observable<SystemMaterialView[]> {
    return this.httpClient.get<SystemMaterialView[]>(this.config.estimateURI + '/material/listallsystematerials').pipe(
      catchError(this.handleError('getSystemMaterials', null)
      ));
  }
 
  addSystemMaterial(systemMaterialView: SystemMaterialView): Observable<SystemMaterialView> {
    return this.httpClient.post<SystemMaterialView>(this.config.estimateURI + '/material/savesystemmaterial', systemMaterialView).pipe(
      catchError(this.handleError('addSystemMaterial', systemMaterialView)
     ));  
  }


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


  getConfigureItems(): Observable<ConfigureItemView[]> {
    return this.httpClient.get<ConfigureItemView[]>(this.config.estimateURI + '/configureitem/listallconfigureitems').pipe(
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



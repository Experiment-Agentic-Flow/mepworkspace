import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Material } from '../models/material.model';
import { Joint } from '../models/joint.model';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { ConfigureItemView } from '../../material/models/configureitem.model';
import { PersistConfig } from '../../config/models/PersistConfig';
import { ConfigureMaterialView } from '@hcworkspace/persist';
import { MaterialViewModel } from '../models/materialinstall.model';
@Injectable({
  providedIn: 'root'
})
export class RestSystemService {

  public ConfigureMaterialList: ConfigureMaterialView[];
  public MaterialInstall: MaterialViewModel[];

  constructor(@Inject(PersistConfigService) public config: PersistConfig, private httpClient: HttpClient, private toastService: ToastService) { }

  initConfigureMaterials(data: ConfigureMaterialView[]) {
    this.ConfigureMaterialList = data;
  }

  initMaterialInstall(data: MaterialViewModel[]) {
    this.MaterialInstall = data;
  }

  getMaterialInstall(): Observable<MaterialViewModel[]> {
    return this.httpClient.get<MaterialViewModel[]>(this.config.estimateURI + '/consumer/listallbdmaterial').pipe(
      catchError(this.handleError('getMaterialInstall', null)
      ));
  }



  getConfigureMaterials(estimateId: string): Observable<ConfigureMaterialView[]> {
    return this.httpClient.get<ConfigureMaterialView[]>(this.config.estimateURI + '/configurematerial/listallconfigurematerials/' + estimateId).pipe(
      catchError(this.handleError('getConfigureMaterials', []))
    );
  }



  addConfigureItem(configureItemView: ConfigureItemView): Observable<ConfigureItemView> {
    return this.httpClient.post<ConfigureItemView>(this.config.estimateURI + '/configureitem/saveconfigureitem', configureItemView).pipe(
      catchError(this.handleError('addConfigureItem', configureItemView)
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
      this.toastService.error(`${operation} failed: ${error.message}`);
      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }
}



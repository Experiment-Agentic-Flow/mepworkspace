import { Injectable, Inject } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { SystemMaterial } from '../models/systemmaterial.model';
import { EstimatesConfig } from '@hcworkspace/estimates';
import { of } from 'rxjs';
import { EstimatesConfigService } from '../config/services/estimates-config.service';
import { catchError } from 'rxjs/operators';
import { MaterialList } from '../models/materiallist.model';
import { JointList } from '../models/jointList.model';
@Injectable({
  providedIn: 'root'
})

export class RestSystemService {

  public SystemMaterialList: SystemMaterial[];
  public Materials: MaterialList[];
  public Joints: JointList[];

  constructor(@Inject(EstimatesConfigService) private env: EstimatesConfig, private httpClient: HttpClient, private toastService: ToastService) { }

  initSystemMaterials(data: SystemMaterial[]) {
    this.SystemMaterialList = data;
  }

  initMaterials(data: MaterialList[]) {
    this.Materials = data;
  }

  initJoints(data: JointList[]) {
    this.Joints = data;
  }


  getMaterials(): Observable<MaterialList[]> {
    return this.httpClient.get<MaterialList[]>(this.env.estimateURI + '/material/listallmaterials').pipe(
      catchError(this.handleError('getMaterials', null)
      ));
  }

  getJoints(): Observable<JointList[]> {
    return this.httpClient.get<JointList[]>(this.env.estimateURI + '/material/listalljoints').pipe(
      catchError(this.handleError('getJoints', null)
      ));
  }

  getSystemMaterials(): Observable<SystemMaterial[]> {
    return this.httpClient.get<SystemMaterial[]>(this.env.estimateURI + '/material/listallsystematerials').pipe(
      catchError(this.handleError('getSystemMaterials', null)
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



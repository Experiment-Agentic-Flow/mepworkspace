import { catchError } from 'rxjs/operators';
import { Observable, of, Subject, BehaviorSubject } from 'rxjs';
import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { FlatConfigMaterialView } from '../models/flatConfigMaterial.model';
import { PersistConfig } from '../../config/models/PersistConfig';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { TakeoffPartView } from '../models/takeoffPart.model';
import { SearchViewModel } from '../models/searchView-model';

@Injectable({
  providedIn: 'root'
})
export class TicksheetService {
  // devnote: need behavior subject so we can intialize it which allows
  // first time call from app to get that first value
  private itemToSearch: BehaviorSubject<string> = new BehaviorSubject(null);
  onItemToSearch = this.itemToSearch.asObservable();
  
  constructor(@Inject(PersistConfigService) private env: PersistConfig, private httpClient: HttpClient, private toastService: ToastService) { }

  searchItemProvided(id: string) {
    //console.log("id:" +id);
    this.itemToSearch.next(id);
  }

  getConfiguredMaterials(estimateId : string) : Observable<FlatConfigMaterialView[]> {
    return this.httpClient.get<FlatConfigMaterialView[]>(this.env.estimateURI + '/configurematerial/listflatconfigurematerial/' + estimateId).pipe(
      catchError(this.handleError('getConfiguredMaterials', []))
    );
  }

  getConfigureMaterialParts(id: string, estimateId): Observable<TakeoffPartView[]> {
    return this.httpClient.get<TakeoffPartView[]>(this.env.estimateURI + '/configureitem/configurematerialparts/' + id + '/' + estimateId).pipe(
      catchError(this.handleError('getConfigureMaterialParts', []))
    )
  }

  searchBuildingData(searchTerm: string): Observable<SearchViewModel> {
    return this.httpClient.get<SearchViewModel>(this.env.estimateURI + '/consumer/searchBuildingData/' + searchTerm).pipe(
      catchError(this.handleError('getConfigureMaterialParts', null))
    );
  }

  // getAuditTrailByDrawingId(drawingId): Observable<any> {
  //   return this.httpClient.get(this.env.ticksheetURI + '/audit/' + drawingId).pipe(
  //     catchError(this.handleError('getAuditTrailByDrawingId', []))
  //   );
  // }

  // saveAuditTrail(audit): Observable<any> {
  //   return this.httpClient.put(this.env.ticksheetURI + '/audit/', audit).pipe(
  //     catchError(this.handleError('saveAuditTrail', []))
  //   );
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

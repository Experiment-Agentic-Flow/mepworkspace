import { catchError, flatMap } from 'rxjs/operators';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastService } from '@hcworkspace/toast';
import { FlatConfigMaterialView } from '../models/flatConfigMaterial.model';
import { PersistConfig } from '../../config/models/PersistConfig';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { TakeoffPartView } from '../models/takeoffPart.model';
import { SearchResultsViewModel } from '../models/searchView-model';
import { FlatSystemsView } from '../models/flatSystem.model';
import { CreateJobItemModel } from '../models/newitem-model';
import { CreateCustomBDItemModel } from '../models/custombditem-model';
import { FittingDataFilter } from '../../item/models/fittingDataFilter.model';
import { EstimatesFacade } from '../../+state/estimates/estimates/estimates.facade';


@Injectable({
  providedIn: 'root'
})
export class TicksheetService {
  
  // devnote: need behavior subject so we can intialize it which allows
  // first time call from app to get that first value
  private itemToSearch: BehaviorSubject<string> = new BehaviorSubject(null);
  onItemToSearch = this.itemToSearch.asObservable();

  constructor(@Inject(PersistConfigService) private env: PersistConfig, 
      private httpClient: HttpClient, 
      private estimatesFacade: EstimatesFacade,
      private toastService: ToastService) { }

  searchItemProvided(id: string) {
    this.itemToSearch.next(id);
  }

  // getConfiguredMaterials(estimateId : string) : Observable<FlatConfigMaterialView[]> {
  //   return this.httpClient.get<FlatConfigMaterialView[]>(this.env.estimateURI + '/configurematerial/listflatconfigurematerial/' + estimateId).pipe(
  //     catchError(this.handleError('getConfiguredMaterials', []))
  //   );
  // }

  // getConfigureMaterialParts(id: string, estimateId): Observable<TakeoffPartView[]> {
  //   return this.httpClient.get<TakeoffPartView[]>(this.env.estimateURI + '/configureitem/configurematerialparts/' + id + '/' + estimateId).pipe(
  //     catchError(this.handleError('getConfigureMaterialParts', []))
  //   )
  // }

  searchBuildingData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.estimatesFacade.selectedEstimateMeasurementSystem$.pipe( 
      flatMap( uom => {
        searchTerm.measurementSystem = !searchTerm.measurementSystem ? uom : searchTerm.measurementSystem;
        return this.httpClient.post<SearchResultsViewModel[]>(this.env.estimateURI + '/consumer', searchTerm).pipe(
          catchError(this.handleError('getConfigureMaterialParts', null))
        );
      })
    )
  }

  getFlatSystems(selectedId: string): Observable<FlatSystemsView[]> {
    return this.httpClient.get<FlatSystemsView[]>(this.env.estimateURI + '/system/listflattenedsystems/' + selectedId);
  }  

  getPicklistParts(takeoffPicklistId: string): Observable<TakeoffPartView[]> {
    return this.httpClient.get<TakeoffPartView[]>(this.env.estimateURI + '/picklist/listpicklistparts/' + takeoffPicklistId);
  }

  addCustomItem(customItem: CreateJobItemModel, estimateId: string, takeoffPicklistId: string): Observable<string> {
    customItem.estimateId = estimateId;
    customItem.picklistId = takeoffPicklistId;
    return this.httpClient.post<string>(this.env.estimateURI + '/picklist/addjobitem/', customItem, {responseType: 'text' as 'json'});
  }

  addBDItem(fittingId: string, estimateId: string, picklistId: string): Observable<string> {
    const payload: CreateCustomBDItemModel = {
      fittingEntryID: fittingId,
      estimateId: estimateId,
      picklistId: picklistId
    }
    return this.httpClient.post<string>(this.env.estimateURI + '/picklist/addcustombditem/', payload, {responseType: 'text' as 'json'});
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

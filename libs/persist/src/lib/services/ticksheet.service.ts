import { catchError, flatMap, map, take } from 'rxjs/operators';
import { Observable, of, combineLatest } from 'rxjs';
import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PersistConfigService } from '../config/services/persist-config.service';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LogsFacade } from '@hcworkspace/logger';
import { FittingDataFilter, SearchResultsViewModel, GridColumn } from '@hcworkspace/content-data';
import { LicenseFacade } from '../+state/license/license.facade';
import { FlatSystemsView, TakeoffPartView, CreateJobItemModel, CreateCustomBDItemModel, PersistConfig, Discriminator } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})
export class TicksheetService {
  discriminator: Discriminator;

  constructor(
    @Inject(PersistConfigService) private env: PersistConfig,
    private httpClient: HttpClient,
    private estimatesFacade: EstimatesFacade,
    private logsFacade: LogsFacade,
    private licenseFacade: LicenseFacade
  ) { }

  getColumns(): Observable<GridColumn[]> {
    return of([
      {
        dataField: 'fittingEntryID',
        caption: 'Fitting Entry ID',
        visible: false
      },
      {
        dataField: 'base64Image',
        caption: 'Image',
        width: 80,
        allowFiltering: false,
        allowSorting: false,
        cellTemplate: 'cellTemplate'
      },
      {
        dataField: 'longDescription',
        caption: 'Item Description',
        width: 250
      },
      {
        dataField: 'materialName',
        caption: 'Material',
        width: 100
      },
      {
        dataField: 'installType',
        caption: 'Install Method',
        width: 100
      },
      {
        dataField: 'productLine',
        caption: 'Product Line',
        width: 160
      },
      {
        dataField: 'product',
        caption: 'Item Type',
        width: 90
      },
      {
        dataField: 'manufacturerName',
        caption: 'Manufacturer',
        width: 100
      },
      {
        dataField: 'fittingUnitsName',
        caption: 'Units'
      }
    ]);
  }

  getContentData(searchTerm: FittingDataFilter): Observable<any[]> {
    return this.estimatesFacade.selectedEstimateMeasurementSystem$.pipe(
      flatMap(uom => {
        //Query not working
        const url = `https://topaz-dev.mepdevops.com/v2.0/Entities?count=50&query=(${searchTerm.searchWords})&backend=pocbd&offset=0`;
        //searchTerm.measurementSystem = !searchTerm.measurementSystem ? uom : searchTerm.measurementSystem;
        return this.httpClient
        //this is a working query but hard coded
          //.get<any[]>('https://topaz-dev.mepdevops.com/v2.0/Entities?count=50&query=(type%3D%3DProductLine%2Ctype%3D%3DMEP.ProductLine%2Ctype%3D%3DCommon.ProductLine)%3B(item.data.manufacturer%3D%3Db98d59ad-48ea-4d7c-bde8-85bd61ed3541%2Citem.data.Manufacturer%3D%3Db98d59ad-48ea-4d7c-bde8-85bd61ed3541)&backend=pocbd&offset=0')
          .get<any[]>(url)
          .pipe(catchError(this.handleError('getConfigureMaterialParts', null)));
      }),
      map(results => {
        let x = 0
        const mappedDataList = [];
        results.data.forEach(item => {
           const mappedData = <SearchResultsViewModel>{
            materialName:  item.attributeSets[0].data.name,
            fittingEntryID: x                    
          }
          mappedDataList[x] = mappedData;
          x++;
        });
        return mappedDataList;
      })
    );
  }

  getFlatSystems(selectedId: string): Observable<FlatSystemsView[]> {
    combineLatest([this.licenseFacade.isUkLicenseFlag$, this.licenseFacade.isCHLicenseFlag$]).pipe(
      take(1),
      map(([isUkLicense, isChLicense]) => {
        this.discriminator = isUkLicense ? Discriminator.UK : (isChLicense ? Discriminator.CH : Discriminator.US);
      })).subscribe();
    return this.httpClient.get<FlatSystemsView[]>(
      this.env.systemURI + '/listflattenedsystems/' + selectedId + '/' + this.discriminator);
  }

  getPicklistParts(takeoffPicklistId: string): Observable<TakeoffPartView[]> {
    return this.httpClient.get<TakeoffPartView[]>(
      this.env.picklistURI + '/listpicklistparts/' + takeoffPicklistId
    );
  }

  addCustomItem(customItem: CreateJobItemModel): Observable<string> {
    return this.httpClient.post<string>(this.env.picklistURI + '/addjobitem/', customItem, {
      responseType: 'text' as 'json'
    });
  }

  addBDItem(fittingId: string, estimateId: string, picklistId: string): Observable<string> {
    const payload: CreateCustomBDItemModel = {
      fittingEntryID: fittingId,
      estimateId: estimateId,
      picklistId: picklistId
    };
    return this.httpClient.post<string>(this.env.picklistURI + '/addcustombditem/', payload, {
      responseType: 'text' as 'json'
    });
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
      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      // Let the app keep running by returning an empty result.
      return of(result as T);
    };
  }
}

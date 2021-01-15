import { catchError, flatMap, map } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PersistConfigService } from '../config/services/persist-config.service';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LogsFacade } from '@hcworkspace/logger';
import { FittingDataFilter, SearchResultsViewModel, GridColumn } from '@hcworkspace/content-data';
import { PersistConfig } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root'
})

//This should retire when we implement new content search for building data
export class TicksheetService {
  constructor(
    @Inject(PersistConfigService) private env: PersistConfig,
    private httpClient: HttpClient,
    private estimatesFacade: EstimatesFacade,
    private logsFacade: LogsFacade
  ) {}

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

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.estimatesFacade.selectedEstimateMeasurementSystem$.pipe(
      flatMap(uom => {
        //searchTerm.measurementSystem = !searchTerm.measurementSystem ? uom : searchTerm.measurementSystem;
        return this.httpClient
          .post<SearchResultsViewModel[]>(this.env.consumerURI, searchTerm)
          .pipe(catchError(this.handleError('getConfigureMaterialParts', null)));
      }),
      map(data => {
        //change to an empty array if data is null
        data = data ?? [];
        data.forEach(x => {
          x.base64Image = 'data:image/png;base64,' + x.base64Image;
        });
        return data;
      })
    );
  }

  /**
   * Handle Http operation that failed.
   * Let the app continue.
   * @param operation - name of the operation that failed
   * @param result - optional value to return as the observable result
   */
  private handleError<T>(operation, result?: T) {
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
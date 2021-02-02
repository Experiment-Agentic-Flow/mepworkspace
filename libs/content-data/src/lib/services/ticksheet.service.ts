import { catchError, flatMap, map } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { LogsFacade } from '@hcworkspace/logger';
import { GridColumn } from '../models/grid-column.model';
import { SearchResultsViewModel } from '../models/search-view.model';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { ContentDataConfig } from '../config/content-data.config';

@Injectable({
  providedIn: 'root'
})
export class TicksheetService {
  constructor(
    private env: ContentDataConfig,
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
        return this.httpClient
          .post<SearchResultsViewModel[]>(this.env.consumerURI, searchTerm)
          .pipe(catchError(this.handleError('getConfigureMaterialParts', null)));
      }),
      map(data => {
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
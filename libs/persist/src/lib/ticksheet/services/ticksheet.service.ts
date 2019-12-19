import { catchError, flatMap, map, take } from 'rxjs/operators';
import { Observable, of } from 'rxjs';
import { Injectable, Inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { PersistConfig } from '../../config/models/PersistConfig';
import { PersistConfigService } from '../../config/services/persist-config.service';
import { TakeoffPartView } from '../models/takeoffPart.model';
import { FlatSystemsView } from '../models/flatSystem.model';
import { CreateJobItemModel } from '../models/newitem-model';
import { CreateCustomBDItemModel } from '../models/custombditem-model';
import { EstimatesFacade } from '../../+state/estimates/estimates/estimates.facade';
import { LogsFacade } from '@hcworkspace/logger';
import { FittingDataFilter, SearchResultsViewModel, GridColumn } from '@hcworkspace/content-data';
import { LicenseFacade } from '../../+state/license/license.facade';
import { Discriminator } from 'libs/adminpicklist/src/lib/model/discriminator.model';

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

  getContentData(searchTerm: FittingDataFilter): Observable<SearchResultsViewModel[]> {
    return this.estimatesFacade.selectedEstimateMeasurementSystem$.pipe(
      flatMap(uom => {
        //searchTerm.measurementSystem = !searchTerm.measurementSystem ? uom : searchTerm.measurementSystem;
        return this.httpClient
          .post<SearchResultsViewModel[]>(this.env.estimateURI + '/consumer', searchTerm)
          .pipe(catchError(this.handleError('getConfigureMaterialParts', null)));
      }),
      map(data => {
        data.forEach(x => {
          x.base64Image = 'data:image/png;base64,' + x.base64Image;
        });
        return data;
      })
    );
  }

  getFlatSystems(selectedId: string): Observable<FlatSystemsView[]> {
    this.licenseFacade.isUkLicenseFlag$
      .pipe(take(1))
      .subscribe(flag => (this.discriminator = flag ? Discriminator.UK : Discriminator.US));
    return this.httpClient.get<FlatSystemsView[]>(
      this.env.estimateURI + '/system/listflattenedsystems/' + selectedId + '/' + this.discriminator + '?api-version=2.0'
    );
  }

  getPicklistParts(takeoffPicklistId: string): Observable<TakeoffPartView[]> {
    return this.httpClient.get<TakeoffPartView[]>(
      this.env.estimateURI + '/picklist/listpicklistparts/' + takeoffPicklistId
    );
  }

  addCustomItem(customItem: CreateJobItemModel): Observable<string> {
    return this.httpClient.post<string>(this.env.estimateURI + '/picklist/addjobitem/', customItem, {
      responseType: 'text' as 'json'
    });
  }

  addBDItem(fittingId: string, estimateId: string, picklistId: string): Observable<string> {
    const payload: CreateCustomBDItemModel = {
      fittingEntryID: fittingId,
      estimateId: estimateId,
      picklistId: picklistId
    };
    return this.httpClient.post<string>(this.env.estimateURI + '/picklist/addcustombditem/', payload, {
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

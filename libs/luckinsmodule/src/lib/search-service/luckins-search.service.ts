import { Injectable, Inject } from '@angular/core';
import { LogsFacade } from '@hcworkspace/logger';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { LuckinsHttpClientService } from 'libs/luckinsmodule/src/lib/httpclient/luckins-http-client.service';
import { LuckinsConfig } from '../config/luckins.config';
import { FittingDataFilter, LuckinsSearchResultsViewModel } from '@hcworkspace/content-data';
import { GridColumn } from '@hcworkspace/content-data';
import { CreateJobItemModel, FittingDetail, FittingSizeViewModel } from '@hcworkspace/persist';

@Injectable({
  providedIn: 'root'
})
export class LuckinsSearchService {
  getItemDetailsAsCustomItem(id: string): Observable<CreateJobItemModel> {
    return this.httpClient.get<FittingDetail>(this.luckinsConfig.luckinsURI + '/consumer/itemdetail/' + id).pipe(map(result => {
      const customItem: CreateJobItemModel = <any>{
        itemName: result.longDescription,
        size: result.sizesString[0],
        shortDescription: result.shortDescription,
        laborHours: result.sizes[0] != null ? result.sizes[0].stdLaborHours : undefined,
        unitPrice: result.sizes[0] != null ? result.sizes[0].harrisonPriceData : undefined,
        fittingEntryId: result != null ? result.fittingEntryID : null
      };
      return customItem;
    }))
  }

  getContentData(searchTerm: FittingDataFilter): Observable<LuckinsSearchResultsViewModel[]> {
    searchTerm.recordCount = 10; //TODO: change this when we have it optimised
    return this.httpClient
      .post<LuckinsSearchResultsViewModel[]>(this.luckinsConfig.luckinsURI + '/consumer', searchTerm)
      .pipe(catchError(this.handleError('getConfigureMaterialParts', null)));
  }

  getColumns(): Observable<GridColumn[]> {
    return of([
      {
        dataField: 'catalogueNumber',
        caption: 'Catalogue Number'
      },
      {
        dataField: 'description',
        caption: 'Description'
      },
      {
        dataField: 'size',
        caption: 'Size'
      },
      {
        dataField: 'finish',
        caption: 'Finish'
      },
      {
        dataField: 'price',
        caption: 'Price'
      },
      {
        dataField: 'per',
        caption: 'Per'
      }
    ]);
  }
  private handleError<T>(operation = 'operation', result?: T) {
    return (error: any): Observable<T> => {
      console.error(error);

      this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
      return of(result as T);
    };
  }

  constructor(
    @Inject(LuckinsConfig) private luckinsConfig: LuckinsConfig,
    private httpClient: LuckinsHttpClientService,
    private logsFacade: LogsFacade
  ) {}
}

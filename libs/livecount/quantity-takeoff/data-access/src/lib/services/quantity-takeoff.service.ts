import { Inject, Injectable } from '@angular/core';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import DataSource from 'devextreme/data/data_source';
import { tap, take } from 'rxjs/operators';
import { RequestOptions } from '../models/request-options';
import { StateService } from '../application-services/state.service';
import { Store } from '@ngrx/store';
import {
  loadTakeoffManager,
  takeoffManagerLoadedSuccess,
} from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.actions';
import { QuantityTakeoffPartialState } from '../+state/quantity-takeoff.reducer';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  ItemType,
  QuantityTakeoffItem,
  RestoreTakeoffQuantity,
  ColumnOptions,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffService {
  constructor(
    @Inject(QUANTITY_TAKEOFF_BASE_URI) private quantityTakeoffBaseURI: string,
    private mepToastService: MepToastService,
    private stateService: StateService,
    private store: Store<QuantityTakeoffPartialState>,
    private httpClient: HttpClient,
    private translocoService: TranslocoService
  ) {}

  getDataSourceConfiguration(requestOptions: RequestOptions) {
    const dataSource = new DataSource({
      store: this.createStoreWithConfigurations(requestOptions),
      onChanged: () => this.store.dispatch(takeoffManagerLoadedSuccess()),
      reshapeOnPush: true,
    });
    return dataSource;
  }

  private createStoreWithConfigurations(requestOptions: RequestOptions) {
    if (!requestOptions.filterOptions.estimateId)
      throw new Error('Invalid options provided: estimate id was not provided!');

    let errorHandler: (error) => void;
    const options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        errorHandler = (error) => this.onErrorHandler(method, error);
        this.onBeforeSend(method, options, requestOptions);
      },
      loadUrl: `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem`,
      updateUrl: `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem`,
      errorHandler: (error) => errorHandler(error),
    };

    options.loadParams = {
      estimateId: requestOptions.filterOptions.estimateId,
      parentId: requestOptions.filterOptions.parentId,
    };

    return createStore(options);
  }

  addTakeoffItem(takeoffItem: QuantityTakeoffItem): Observable<QuantityTakeoffItem> {
    return this.httpClient.post<QuantityTakeoffItem>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem`,
      takeoffItem,
      { headers: this.getHeaders() }
    );
  }

  getItemTypes(): ItemType[] {
    let itemTypeKeys = Object.keys(QuantityTakeoffItemType) as QuantityTakeoffItemType[];
    return itemTypeKeys.map((key) => ({
      id: key,
      name: this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${key}`),
    }));
  }

  deleteTakeoffItem(id: string) {
    return this.httpClient.delete<string[]>(`${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/${id}`);
  }

  getModel3DIndicesAssociatedWithTakeoffItem(estimateId: string, itemId: string): Observable<number[]> {
    return this.httpClient.get<number[]>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/3DModelElements?estimateId=${estimateId}&itemId=${itemId}`
    );
  }

  restoreTakeoffQuantity(restoreRequest: RestoreTakeoffQuantity) {
    return this.httpClient.put<boolean>(
      `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/restoreQuantity`,
      restoreRequest
    );
  }

  loadColumnOptions(estimateId: string): Observable<ColumnOptions> {
    return this.httpClient.get<ColumnOptions>(`${this.quantityTakeoffBaseURI}/Connect3DModel/${estimateId}`);
  }

  private onBeforeSend(method: any, options: any, requestOptions: RequestOptions) {
    this.store.dispatch(loadTakeoffManager());
    options.headers = this.getHeaders();
    return this.stateService.accessToken$
      .pipe(
        tap((token) => (options.headers = { Authorization: `Bearer ${token}` })),
        take(1)
      )
      .toPromise();
  }

  private onErrorHandler(method, error: Error) {
    this.mepToastService.error(error.message);
  }

  private getHeaders(): HttpHeaders {
    let header: HttpHeaders;
    this.stateService.accessToken$
      .pipe(take(1))
      .subscribe((token) => (header = new HttpHeaders({ Authorization: `Bearer ${token}` })));

    return header;
  }
}

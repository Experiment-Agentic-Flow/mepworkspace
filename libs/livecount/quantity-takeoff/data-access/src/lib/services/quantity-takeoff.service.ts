import { Inject, Injectable } from '@angular/core';
import { QUANTITY_TAKEOFF_BASE_URI } from '@hcworkspace/livecount/quantity-takeoff/tokens';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import DataSource from 'devextreme/data/data_source';
import { take } from 'rxjs/operators';
import { RequestOptions } from '../models/request-options';
import { StateService } from '../application-services/state.service';
import { Store } from '@ngrx/store';
import {
  loadTakeoffManager,
  takeoffManagerLoadedSuccess,
} from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.actions';
import { QuantityTakeoffPartialState } from '../+state/quantity-takeoff.reducer';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { firstValueFrom, Observable } from 'rxjs';
import {
  ItemType,
  QuantityTakeoffItem,
  RestoreTakeoffQuantity,
  ColumnOptions,
  UpdateItemType,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';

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
    private translocoService: TranslocoService,
    private estimatesApi: EstimatesApi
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
    const options: Options = {
      key: 'id',
      onBeforeSend: this.beforeSendFn,
      loadUrl: `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem`,
      updateUrl: `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    options.loadParams = {
      estimateId: requestOptions.filterOptions.estimateId,
      parentId: requestOptions.filterOptions.parentId,
    };

    return createStore(options);
  }

  addTakeoffItem(takeoffItem: QuantityTakeoffItem): Observable<boolean> {
    return this.httpClient.post<boolean>(`${this.quantityTakeoffBaseURI}/QuantityTakeoffItem`, takeoffItem, {
      headers: this.getHeaders(),
    });
  }

  fetchNonApplicableQuantityTakeoffIdsByItemType(
    updateItemTypeRequest: UpdateItemType
  ): Observable<string[]> {
    const url = `${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/NonApplicableQuantityTakeoffIds`;
    const params = {
      estimateId: updateItemTypeRequest.estimateId,
      itemId: updateItemTypeRequest.itemId,
      proposedItemTypeChange: updateItemTypeRequest.proposedItemTypeChange
    };

    return this.httpClient.get<string[]>(url, { params });
  }

  getItemTypes(): ItemType[] {
    let itemTypeKeys = Object.keys(QuantityTakeoffItemType) as QuantityTakeoffItemType[];
    return itemTypeKeys.map((key) => ({
      id: key,
      name: this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${key}`),
    }));
  }

  deleteTakeoffItem(id: string, deleteItem: boolean) {
    return this.httpClient.delete<string[]>(`${this.quantityTakeoffBaseURI}/QuantityTakeoffItem/${id}?deleteItem=${deleteItem}`);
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
    return this.httpClient.get<ColumnOptions>(
      `${this.quantityTakeoffBaseURI}/Connect3DModel/columnoptions/${estimateId}`
    );
  }

  private beforeSendFn = async (method: any, options: any) => {
    this.store.dispatch(loadTakeoffManager());
    const accessToken = await firstValueFrom(this.stateService.accessToken$);
    options.headers = { Authorization: `Bearer ${accessToken}` };

    // the method is "update" when there is a change in any value of the grid
    // also note, the updateUrl is what will be called
    if (method === 'update') {
      const selectedEstimate = await firstValueFrom(this.estimatesApi.selectedEstimate$);
      options.data = {
        ...options.data,
        isMetricJob: selectedEstimate?.measurementSystem === MeasurementSystem.MetricScale,
      };
    }
  };

  private onErrorHandler(error: Error) {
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

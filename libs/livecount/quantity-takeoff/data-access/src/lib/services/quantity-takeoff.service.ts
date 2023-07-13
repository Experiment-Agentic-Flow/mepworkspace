import { Inject, Injectable } from '@angular/core';
import { QuantityTakeoffConfig } from '../config/quantity-takeoff.config';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { tap, take } from 'rxjs/operators';
import { FilterOptions } from '../models/filter-options';
import { RequestOptions } from '../models/request-options';
import { StateService } from '../application-services/state.service';
import { Store } from '@ngrx/store';
import { takeoffManagerLoadedSuccess } from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.actions';
import { QuantityTakeoffPartialState } from '../+state/quantity-takeoff.reducer';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { QuantityTakeoffItem } from '@hcworkspace/livecount/quantity-takeoff/model';
import { QuantityTakeoffItemType } from '@hcworkspace/livecount/quantity-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffService {
  constructor(
    @Inject(QuantityTakeoffConfig) private quantityTakeoffConfig: QuantityTakeoffConfig,
    private mepToastService: MepToastService,
    private stateService: StateService,
    private store: Store<QuantityTakeoffPartialState>,
    private httpClient: HttpClient,
    private translocoService: TranslocoService
  ) {}

  getDataSourceConfiguration(datasource: DataSource, requestOptions: RequestOptions) {
    if (!requestOptions.filterOptions.estimateId)
      throw new Error('Invalid options provided: estimate id was not provided!');

    let loadUrl: string;
    loadUrl = `${this.quantityTakeoffConfig.quantityTakeoffURI}/QuantityTakeoffItem`;

    let errorHandler: (error) => void;
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        errorHandler = (error) => this.onErrorHandler(method, error);
        return this.stateService.accessToken$
          .pipe(
            tap((token) => (options.headers = { Authorization: `Bearer ${token}` })),
            take(1)
          )
          .toPromise();
      },
      loadUrl: loadUrl,
      updateUrl: `${this.quantityTakeoffConfig.quantityTakeoffURI}/QuantityTakeoffItem`,
      errorHandler: (error) => errorHandler(error),
    };

    options.loadParams = {
      estimateId: requestOptions.filterOptions.estimateId,
    };

    const store = AspNetData.createStore(options);
    datasource = new DataSource({
      store: store,
      filter: this.buildFilter(requestOptions.filterOptions),
      onChanged: () => this.store.dispatch(takeoffManagerLoadedSuccess()),
      reshapeOnPush: true,
    });

    return datasource;
  }

  addTakeoffItem(takeoffItem: QuantityTakeoffItem): Observable<QuantityTakeoffItem> {
    return this.httpClient.post<QuantityTakeoffItem>(
      `${this.quantityTakeoffConfig.quantityTakeoffURI}/QuantityTakeoffItem`,
      takeoffItem,
      { headers: this.getHeaders() }
    );
  }

  deleteTakeoffItems(takeoffItemIds: string[]) {
    return this.httpClient.delete<boolean>(`${this.quantityTakeoffConfig.quantityTakeoffURI}/QuantityTakeoffItem`, {body:takeoffItemIds});
  }

  getItemTypes(): { id: string; name: QuantityTakeoffItemType }[] {
    let itemTypeValues = Object.values(QuantityTakeoffItemType) as QuantityTakeoffItemType[];
    return itemTypeValues
      .filter((value) => Number.isNaN(Number(value)))
      .map((value) => ({
        id: QuantityTakeoffItemType[value],
        name: this.translocoService.translate(`quantityTakeoffFeature.itemTypes.${value}`),
      }));
  }

  private buildFilter(filterOptions: FilterOptions) {
    const filter = [['estimateId', '=', filterOptions.estimateId]];
    return filter;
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

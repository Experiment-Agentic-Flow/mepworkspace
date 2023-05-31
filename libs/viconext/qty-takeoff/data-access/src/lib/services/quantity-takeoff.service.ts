import { Inject, Injectable } from '@angular/core';
import { QuantityTakeoffConfig } from '../config/quantity-takeoff.config';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast/util';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { tap, take } from 'rxjs/operators';
import { FilterOptions } from '../models/filter-options';
import { RequestOptions } from '../models/request-options';
import { StateService } from '../application-services/state.service';
import { Store } from '@ngrx/store';
import { takeoffManagerLoadedSuccess } from '../+state/quantity-takeoff-manager/quantity-takeoff-manager.actions';
import { QuantityTakeoffPartialState } from '../+state/quantity-takeoff.reducer';
import { QuantityTakeoffItemType } from '@hcworkspace/viconext/qty-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';

@Injectable({
  providedIn: 'root',
})
export class QuantityTakeoffService {
  constructor(
    @Inject(QuantityTakeoffConfig) private qtyTakeoffConfig: QuantityTakeoffConfig,
    private mepToastService: MepToastService,
    private stateService: StateService,
    private store: Store<QuantityTakeoffPartialState>,
    private translocoService: TranslocoService
  ) {}

  getDataSourceConfiguration(datasource: DataSource, requestOptions: RequestOptions) {
    if (!requestOptions.filterOptions.estimateId)
      throw new Error('Invalid options provided: estimate id was not provided!');

    let loadUrl: string;
    loadUrl = `${this.qtyTakeoffConfig.quantityTakeoffURI}/QuantityTakeoffItem`;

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
      updateUrl: `${this.qtyTakeoffConfig.quantityTakeoffURI}/QuantityTakeoffItem`,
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

  getItemTypes(): { id: string; name: QuantityTakeoffItemType }[] {
    let itemTypeValues = Object.values(QuantityTakeoffItemType) as QuantityTakeoffItemType[];
    return itemTypeValues
      .filter((value) => Number.isNaN(Number(value)))
      .map((value) => ({
        id: QuantityTakeoffItemType[value],
        name: this.translocoService.translate(`qtyTakeoffFeature.itemTypes.${value}`),
      }));
  }

  private buildFilter(filterOptions: FilterOptions) {
    const filter = [['estimateId', '=', filterOptions.estimateId]];
    return filter;
  }

  private onErrorHandler(method, error: Error) {
    this.mepToastService.error(error.message);
  }
  addTakeoffItem(takeoffItem: QuantityTakeoffItem): Observable<QuantityTakeoffItem> {
    return this.httpClient.post<QuantityTakeoffItem>(this.quantityTakeoffConfig.quantityTakeoffURI, takeoffItem);
  }
}

import { Inject, Injectable } from '@angular/core';
import { Observable, map, take, tap } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/core/model';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';

@Injectable({
  providedIn: 'root',
})
export class TypicalsService {
  dataSource!: DataSource;
  selectedEstimateId: string;
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemURI: string,
    private httpClient: HttpClient,
    private estimatesApi: EstimatesApi,
    protected authenticateApi: AuthenticateApi
  ) {
    this.estimatesApi.selectedEstimateId$.subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });
  }

  createTypical(typicalData: { estimateId: string; name: string }): Observable<any> {
    return this.httpClient.post<boolean>(this.estimateLineItemURI + '/typicals', typicalData);
  }

  getDataSourceConfiguration(dataSource: any) {
    if (!this.selectedEstimateId) {
      throw new Error('Invalid options provided: estimate id was not provided!');
    }
    let loadUrl: string;
    loadUrl = `${this.estimateLineItemURI}/customlineitem/records/custom-items`;

    
    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => {
        options.cache = true;
        return this.authenticateApi.accessToken$
          .pipe(
            tap((token) => (options.headers = { Authorization: `Bearer ${token}` })),
            take(1)
          )
          .toPromise();
      },
      loadUrl: loadUrl
    };

    options.loadParams = {
      distinctBy: 'ItemId',
      estimateId: this.selectedEstimateId,
    };
    const store = AspNetData.createStore(options);

    dataSource = new DataSource({
      store: store,
      filter: this.buildFilter(),
      reshapeOnPush: true,
    });

    this.dataSource = dataSource;

    return dataSource;
  }

  private buildFilter() {
    const filter = [['estimateId', '=', this.selectedEstimateId]];
    filter.push(['catalog', '=', ContentCatalog.Custom]);

    return filter;
  }
}

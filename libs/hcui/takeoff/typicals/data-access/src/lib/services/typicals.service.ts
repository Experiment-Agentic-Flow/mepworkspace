import { Inject, Injectable } from '@angular/core';
import { Observable, lastValueFrom, take } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import DataSource from 'devextreme/data/data_source';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { TypicalDefinition } from '@hcworkspace/hcui/takeoff/typicals/model';
import { EditTypicalRequest } from '@hcworkspace/hcui/takeoff/orchestrator/model';

@Injectable({
  providedIn: 'root',
})
export class TypicalsService {
  selectedEstimateId: string;
  constructor(
    @Inject(ESTIMATE_LINE_ITEM_BASE_URI) private estimateLineItemURI: string,
    private httpClient: HttpClient,
    private estimatesApi: EstimatesApi,
    private authenticateApi: AuthenticateApi
  ) {
    this.estimatesApi.selectedEstimateId$.subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });
  }

  createTypical(typicalData: { estimateId: string; name: string }): Observable<boolean> {
    return this.httpClient.post<boolean>(this.estimateLineItemURI + '/typicals', typicalData);
  }

  checkIsExistingTypical(typicalData: { estimateId: string; name: string }): Observable<boolean> {
    return this.httpClient.get<boolean>(
      `${this.estimateLineItemURI}/typicals/exists` +
        `?name=${typicalData.name}` +
        `&estimateId=${typicalData.estimateId}`
    );
  }

  editTypical(editTypicalRequest: EditTypicalRequest): Observable<any> {
    return this.httpClient.post<boolean>(this.estimateLineItemURI + '/typicals/edit', editTypicalRequest);
  }

  addItemsToTypical(typicalInfo: { typicalHeaderId: string; typicalDefinitionIds: string[] }): Observable<any> {
    var addItemsToTypicalRequest = {
      typicalHeaderId: typicalInfo.typicalHeaderId,
      typicalDefinitionIds: typicalInfo.typicalDefinitionIds,
      estimateId: this.selectedEstimateId,
    };
    return this.httpClient.post<boolean>(this.estimateLineItemURI + '/typicals/addItems', addItemsToTypicalRequest);
  }

  getTypicalDefinition(estimateId: string, typicalHeaderId: string): Observable<TypicalDefinition> {
    return this.httpClient.get<TypicalDefinition>(
      `${this.estimateLineItemURI}/typicals/${estimateId}/${typicalHeaderId}`
    );
  }

  getDataSourceConfiguration(dataSource: any) {
    let loadUrl: string;
    loadUrl = `${this.estimateLineItemURI}/v1/${this.selectedEstimateId}/typicals`;

    const options: AspNetData.Options = {
      key: 'id',
      onBeforeSend: async (method: any, options: any) => {
        options.cache = true;
        const accessToken = await lastValueFrom(this.authenticateApi.accessToken$.pipe(take(1)));
        options.headers = { Authorization: `Bearer ${accessToken}` };
      },
      loadUrl: loadUrl,
      loadParams: {
        estimateId: this.selectedEstimateId,
      },
    };

    const store = AspNetData.createStore(options);

    dataSource = new DataSource({
      store: store,
      filter: this.buildFilter(),
      reshapeOnPush: true,
      postProcess: (data) => {
        return data.sort((a, b) => a.itemDescription.localeCompare(b.itemDescription, undefined, { numeric: true }));
      },
    });

    return dataSource;
  }

  private buildFilter() {
    const filter = [['estimateId', '=', this.selectedEstimateId]];
    filter.push(['catalog', '=', Catalog.Typical]);

    return filter;
  }
}

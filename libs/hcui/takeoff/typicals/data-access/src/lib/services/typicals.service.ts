import { Inject, Injectable } from '@angular/core';
import { Observable, lastValueFrom } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { ESTIMATE_LINE_ITEM_BASE_URI } from '@hcworkspace/hcui/takeoff/tokens';
import DataSource from 'devextreme/data/data_source';
import CustomStore from 'devextreme/data/custom_store';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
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
    private estimatesApi: EstimatesApi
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
    const store = new CustomStore({
      key: 'id',
      load: () => {
        return lastValueFrom(
          this.httpClient.get<any[]>(`${this.estimateLineItemURI}/typicals/${this.selectedEstimateId}`)
        );
      },
    });

    dataSource = new DataSource({
      store: store,
      reshapeOnPush: true,
      postProcess: (data) => {
        return data.sort((a, b) => a.itemDescription.localeCompare(b.itemDescription, undefined, { numeric: true }));
      },
    });

    return dataSource;
  }
}

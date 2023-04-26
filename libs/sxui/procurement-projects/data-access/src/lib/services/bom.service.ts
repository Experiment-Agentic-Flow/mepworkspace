import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BomModel, BomRequestOptions, CreateBomRequest } from '@hcworkspace/sxui/procurement-projects/model';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import { loadBomLinesSuccess } from '../+state/projects.actions';
import { Store } from '@ngrx/store';
import { ProjectsPartialState } from '@hcworkspace/shared/platform/projects/data-access';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { BomConfig } from '../config/bomConfig';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BomService {
  constructor(
    private httpClient: HttpClient,
    private config: BomConfig,
    private store: Store<ProjectsPartialState>,
    private logsFacade: LogsFacade
  ) {}

  getBom(bomId: string) {
    return this.httpClient.get<BomModel>(`${this.config.contentProcurementManagerURI}/v2/boms/${bomId}`);
  }

  getBoms(projectId: string) {
    return this.httpClient.get<BomModel[]>(`${this.config.contentProcurementManagerURI}/bom/${projectId}`);
  }

  createBom(bom: CreateBomRequest) {
    return of('a');
  }

  getBomsCount(projectId: string) {
    return this.httpClient.get<number>(`${this.config.contentProcurementManagerURI}/bom/count/${projectId}`);
  }

  getDataSourceConfiguration(requestOptions: BomRequestOptions): { store: CustomStore; dataSource: DataSource } {
    if (!requestOptions.authorizationToken) throw new Error('invalid options: authorization token not provided');
    if (!requestOptions.bomId) throw new Error('invalid options: bom id not provided');

    const options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, requestOptions),
      loadUrl: `${this.config.contentProcurementManagerURI}/bomlines/${requestOptions.bomId}`,
      updateUrl: `${this.config.contentProcurementManagerURI}/bomlines`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    const store = createStore(options);
    const dataSource = new DataSource({
      store: store,
      reshapeOnPush: true,
      onChanged: () => this.store.dispatch(loadBomLinesSuccess()),
      filter: ['bomId', '=', requestOptions.bomId],
    });
    return { store, dataSource };
  }

  private onBeforeSend(method: any, options: any, requestOptions: BomRequestOptions): any {
    options.headers = {
      Authorization: `Bearer ${requestOptions.authorizationToken}`,
    };

    return options;
  }

  private onErrorHandler(error: Error) {
    this.logsFacade.saveLog(`There was an issue with the request: ${error.message}`, 'error');
  }
}

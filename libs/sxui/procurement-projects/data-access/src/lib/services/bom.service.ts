import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BomMetaData, BomModel, BomRequestOptions, CreateBomDefinitionRequest, JobContentsSource, UploadBomFileResponse } from '@hcworkspace/sxui/procurement-projects/model';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import { loadBomLinesSuccess } from '../+state/projects.actions';
import { Store } from '@ngrx/store';
import { ProjectsPartialState } from '@hcworkspace/shared/platform/projects/data-access';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { BomConfig } from '../config/bomConfig';
import { JobContentsConfig } from '../config/job-contents.config';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class BomService {
  constructor(
    private httpClient: HttpClient,
    private config: BomConfig,
    private jobContentsConfig: JobContentsConfig,
    private store: Store<ProjectsPartialState>,
    private logsFacade: LogsFacade
  ) {}

  getBom(bomId: string) {
    return this.httpClient.get<BomModel>(`${this.config.contentProcurementManagerURI}/v2/boms/${bomId}`);
  }

  createBomDefinition(bomDefinition: CreateBomDefinitionRequest){
    return this.httpClient.post<string>(`${this.config.contentProcurementManagerURI}/v2/bomdefinitions`, bomDefinition);
  }

  getBoms(projectId: string) {
    return this.httpClient.get<BomModel[]>(`${this.config.contentProcurementManagerURI}/bom/${projectId}`);
  }

  getBomsCount(projectId: string) {
    return this.httpClient.get<number>(`${this.config.contentProcurementManagerURI}/bom/count/${projectId}`);
  }

  getBomFileUploadUri(applicationName: string, source: JobContentsSource): Observable<UploadBomFileResponse> {
    const uri = source === JobContentsSource.Estimation 
      ? this.jobContentsConfig.jobContentURI 
      : this.jobContentsConfig.modelItemURI;
    var request = this.httpClient.get<UploadBomFileResponse>(`${uri.trim()}/UploadRequest?application-name=${applicationName}`);
    return request;
  }

  uploadBomFile(url: string, metadata: BomMetaData, file: File) {
    var contentType = '';
    var fileName = file.name.toLowerCase()

    switch(true) {
      case fileName.includes('.csv'): {
        contentType = 'text/csv';
        break;
      }
      case fileName.includes('.xlsx'): {
        contentType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        break;
      }
      case file.name.includes('.xls'): {
        contentType = 'application/vnd.ms-excel';
        break;
      }
      case file.name.includes('.txt'): {
        contentType = 'text/plain';
        break;
      }
      default: {
        contentType = 'application/json'
      }
    }

    return this.httpClient.put(url, file, {
      headers: { 
        'x-ms-blob-type': 'BlockBlob',
        'x-ms-meta-filedata': JSON.stringify(metadata),
        'content-type': contentType,
        // Azure blob upload needs Authorization header removed
        'noAuthorization': 'true'
      }
    });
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

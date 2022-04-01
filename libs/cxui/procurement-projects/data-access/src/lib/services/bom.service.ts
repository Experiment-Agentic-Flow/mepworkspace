import { Injectable } from '@angular/core';
import { BomModel, BomRequestOptions } from '@hcworkspace/cxui/procurement-projects/model';
import CustomStore from 'devextreme/data/custom_store';
import DataSource from 'devextreme/data/data_source';
import { createStore, Options } from 'devextreme-aspnet-data-nojquery';
import { of } from 'rxjs';
import { loadBomItemsSuccess } from '../+state/projects.actions';
import { BomDataAccessConfig } from '../config/bom.config';
import { Store } from '@ngrx/store';
import { ProjectsPartialState } from '@hcworkspace/shared/projects/data-access';
import { LogsFacade } from '@hcworkspace/logger';

@Injectable({
  providedIn: 'root',
})
export class BomService {
  constructor(
    private bomConfig: BomDataAccessConfig,
    private store: Store<ProjectsPartialState>,
    private logsFacade: LogsFacade
  ) {}

  getBoms() {
    const bomList: BomModel[] = [
      {
        bomName: 'test BOM',
        bomDescription: 'Description of the test BOM',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'John',
        lastUpdatedDate: new Date(),
        projectId: null,
      },
      {
        bomName: 'BOM 1234',
        bomDescription: 'wonderful serenity',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'Caroline',
        lastUpdatedDate: new Date(),
        projectId: null,
      },
      {
        bomName: 'BOM 674',
        bomDescription: 'countless indescribable forms of the insects and flies',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'William',
        lastUpdatedDate: new Date(),
        projectId: null,
      },
      {
        bomName: 'name',
        bomDescription: 'another BOM',
        sourceType: 'Estimation MEP',
        createDate: new Date(),
        createdBy: 'Oliver',
        lastUpdatedDate: new Date(),
        projectId: null,
      },
    ];
    return of(bomList);
  }

  getDataSourceConfiguration(requestOptions: BomRequestOptions): { store: CustomStore; dataSource: DataSource } {
    if (!requestOptions.authorizationToken) throw new Error('invalid options: authorization token not provided');
    if (!requestOptions.bomId) throw new Error('invalid options: estimate id not provided');

    const options: Options = {
      key: 'id',
      onBeforeSend: (method: any, options: any) => this.onBeforeSend(method, options, requestOptions),
      loadUrl: `${this.bomConfig.contentProcurementManagerURI}/contentprocurementmanager/bom-items/${requestOptions.bomId}`,
      errorHandler: (error) => this.onErrorHandler(error),
    };

    const store = createStore(options);
    const dataSource = new DataSource({
      store: store,
      reshapeOnPush: true,
      onChanged: () => this.store.dispatch(loadBomItemsSuccess()),
      filter: ['estimateId', '=', requestOptions.bomId],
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

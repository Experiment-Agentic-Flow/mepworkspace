import { Inject, Injectable } from '@angular/core';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/core/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { take, tap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { EstimateAssembliesConfig } from '../config/estimate-assemblies.config';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class EstimateAssembliesDataSourceBuilderService {
  dataSource!: DataSource;
  selectedEstimateId: string;

  constructor(
    @Inject(EstimateAssembliesConfig) private estimateAssembliesConfig: EstimateAssembliesConfig,
    private toastService: MepToastService,
    private translocoService: TranslocoService,
    private stateService: StateService
  ) {
    this.stateService.selectedEstimateId$.subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });
  }

  getDataSourceConfiguration(dataSource: any) {
    let mockItem1: Partial<EstimateLineItem> = { id: "12345", isAssembly: true, itemDescription: "First sample estimate assembly", catalog: Catalog.Custom };
    let mockItem2: Partial<EstimateLineItem> = { id: "67890", isAssembly: true, itemDescription: "Second sample estimate assembly", catalog: Catalog.Custom };
    this.dataSource = new DataSource([mockItem1, mockItem2]);
    return this.dataSource;

    // if (!this.selectedEstimateId) {
    //   throw new Error('Invalid options provided: estimate id was not provided!');
    // }
    // let loadUrl: string;
    // loadUrl = `${this.estimateAssembliesConfig.estimateLineItemURI}/estimateassemblies/records/estimate-assemblies`;

    // let errorHandler: (error: any) => void;
    // const options: AspNetData.Options = {
    //   key: 'id',
    //   onBeforeSend: (method: any, options: any) => {
    //     errorHandler = (error) => this.onErrorHandler(method, error);
    //     return this.stateService.accessToken$
    //       .pipe(
    //         tap((token) => (options.headers = { Authorization: `Bearer ${token}` })),
    //         take(1)
    //       )
    //       .toPromise();
    //   },
    //   loadUrl: loadUrl,
    //   updateUrl: `${this.estimateAssembliesConfig.estimateLineItemURIV2}/estimatelineitem/records`,
    //   errorHandler: (error) => errorHandler(error),
    // };

    // options.loadParams = {
    //   distinctBy: 'ItemId',
    //   estimateId: this.selectedEstimateId,
    // };
    // const store = AspNetData.createStore(options);

    // dataSource = new DataSource({
    //   store: store,
    //   filter: this.buildFilter(),
    //   reshapeOnPush: true,
    // });

    // this.dataSource = dataSource;

    // return dataSource;
  }

  // private onErrorHandler(method: any, error: Error) {
  //   if (method === 'update') {
  //     this.toastService.error(this.translocoService.translate('takeoffEstimateAssembliesDataAccess.changeNotSavedMessage'));
  //   } else {
  //     this.toastService.error(error.message);
  //   }
  // }

  // private buildFilter() {
  //   const filter = [['estimateId', '=', this.selectedEstimateId]];
  //   filter.push(['catalog', '=', ContentCatalog.Custom]);

  //   return filter;
  // }
}

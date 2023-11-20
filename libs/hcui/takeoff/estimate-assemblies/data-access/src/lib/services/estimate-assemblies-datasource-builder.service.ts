import { Inject, Injectable } from '@angular/core';
import { ContentCatalog } from '@hcworkspace/hcui/takeoff/core/model';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import * as AspNetData from 'devextreme-aspnet-data-nojquery';
import DataSource from 'devextreme/data/data_source';
import { take, tap } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { EstimateAssembliesConfig } from '../config/estimate-assemblies.config';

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
    this.dataSource = new DataSource([]);
    return this.dataSource;
  }
}

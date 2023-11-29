import { Inject, Injectable } from '@angular/core';

import DataSource from 'devextreme/data/data_source';
import { StateService } from '../application-services/state.service';
import { EstimateAssembliesConfig } from '../config/estimate-assemblies.config';
import { EstimateLineItem, Metadata } from '@hcworkspace/takeoff/estimate/model';
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class EstimateAssembliesDataSourceBuilderService {
  dataSource!: DataSource;
  selectedEstimateId: string;

  constructor(
    @Inject(EstimateAssembliesConfig) private estimateAssembliesConfig: EstimateAssembliesConfig,
    private stateService: StateService
  ) {
    this.stateService.selectedEstimateId$.subscribe((selectedEstimateId) => {
      this.selectedEstimateId = selectedEstimateId;
    });
  }

  getDataSourceConfiguration(dataSource: any) {
    let mockItem1: Partial<EstimateLineItem> = { 
      id: "12345", 
      isAssembly: true, 
      itemDescription: "First mock estimate assembly", 
      metadata: { createdDate: new Date(Date.now()), lastUpdatedDate: new Date(Date.now()) } as Metadata,
      catalog: Catalog.Custom 
    };
    let mockItem2: Partial<EstimateLineItem> = { 
      id: "67890", 
      isAssembly: true, 
      itemDescription: "Second mock estimate assembly", 
      metadata: { createdDate: new Date(Date.now()), lastUpdatedDate: new Date(Date.now()) } as Metadata,
      catalog: Catalog.Custom 
    };
    this.dataSource = new DataSource([mockItem1, mockItem2]);    
    return this.dataSource;
  }
}

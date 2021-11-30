import { Injectable } from '@angular/core';
import { ApplicationType } from '@hcworkspace/data-models/estimate-models';
import { createGridOptions, createToolbarOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { take } from 'rxjs/operators';
import { StateService } from '../../../application-services/state.service';
import { EstimateGridColumnDefinition } from './estimate-grid-column-definition';

@Injectable({
  providedIn: 'root',
})
export class EstimateGridConfig {
  options: MEPGridOptions;
  applicationType : string;
  constructor(private columnDefinitions: EstimateGridColumnDefinition, private stateService: StateService) {
    this.stateService.manageApplicationId$.pipe(take(1)).subscribe(applicationType=>{
      this.applicationType = applicationType;
    })
    this.options = createGridOptions({
      columns: this.getGridColumns(),
      toolbarOptions: createToolbarOptions(),
    });
  }

  private getGridColumns() {
    if(this.applicationType == ApplicationType.Livecount){
      return [
        this.columnDefinitions.name,
        this.columnDefinitions.createdDate,
        this.columnDefinitions.lastUpdatedDate,
      ];
    }

    return [
      this.columnDefinitions.name,
      this.columnDefinitions.estimateId,
      this.columnDefinitions.status,
      this.columnDefinitions.submitByDate,
      this.columnDefinitions.industry,
      this.columnDefinitions.createdDate,
      this.columnDefinitions.createdBy,
    ];
   
  }
}

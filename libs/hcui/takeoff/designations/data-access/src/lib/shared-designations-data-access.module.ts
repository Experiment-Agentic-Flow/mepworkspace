import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DesignationsApi } from '@hcworkspace/hcui/takeoff/designations/api';
import { DesignationsApiService } from './api-services/designations-api.service';
import { StoreModule } from '@ngrx/store';
import { DesignationsFacade } from './+state/designations.facade';
import * as fromDesignations from './+state/designations.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromDesignations.DESIGNATIONS_FEATURE_KEY, fromDesignations.designationsReducer),
  ],
  providers: [
    DesignationsFacade,
    { provide: DesignationsApi, useExisting: DesignationsApiService }
  ],
})
export class SharedDesignationsDataAccessModule {}

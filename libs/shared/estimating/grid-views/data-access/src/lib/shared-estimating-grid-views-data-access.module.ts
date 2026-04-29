import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromGridViews from './+state/grid-views.reducer';
import { GridViewsEffects } from './+state/grid-views.effects';
import { GridViewsFacade } from './+state/grid-views.facade';
import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';
import { GridViewsApiService } from './api-services/grid-views-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromGridViews.GRID_VIEWS_FEATURE_KEY, fromGridViews.gridViewsReducer),
    EffectsModule.forFeature([GridViewsEffects]),
  ],
  providers: [
    GridViewsFacade,
    { provide: GridViewsApi, useExisting: GridViewsApiService }
  ],
})
export class SharedEstimatingGridViewsDataAccessModule {}

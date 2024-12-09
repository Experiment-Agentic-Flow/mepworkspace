import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromMepGridViews from './+state/mep-grid-views.reducer';
import { MepGridViewsEffects } from './+state/mep-grid-views.effects';
import { MepGridViewsFacade } from './+state/mep-grid-views.facade';
import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';
import { MepGridViewsApiService } from './api-services/mep-grid-views-api.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromMepGridViews.MEP_GRID_VIEWS_FEATURE_KEY, fromMepGridViews.mepGridViewsReducer),
    EffectsModule.forFeature([MepGridViewsEffects]),
  ],
  providers: [MepGridViewsFacade,
    MepGridViewsApiService,
    { provide: MepGridViewsApi, useExisting: MepGridViewsApiService }
  ],
})
export class LivecountMepGridViewsDataAccessModule {}

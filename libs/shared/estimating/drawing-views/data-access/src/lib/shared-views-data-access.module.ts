import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromViews from './+state/views.reducer';
import { ViewsEffects } from './+state/views.effects';
import { ViewsFacade } from './+state/views.facade';
import { ViewsConfig } from './config/views.config';
import { DrawingViewsApiService } from './api-services/drawing-views-api.service';
import { DrawingViewsApi } from '@hcworkspace/shared/estimating/drawing-views/api';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromViews.VIEWS_FEATURE_KEY, fromViews.reducer),
    EffectsModule.forFeature([ViewsEffects]),
  ],
  providers: [ViewsFacade, { provide: DrawingViewsApi, useExisting: DrawingViewsApiService }], //will most likely not need this anymore
})
export class SharedViewsDataAccessModule {
  static forRoot(config: ViewsConfig): ModuleWithProviders<SharedViewsDataAccessModule> {
    return {
      ngModule: SharedViewsDataAccessModule,
      providers: [{ provide: ViewsConfig, useValue: config }],
    };
  }
}

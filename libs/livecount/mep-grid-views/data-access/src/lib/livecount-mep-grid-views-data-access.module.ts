import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromMepGridViews from './+state/mep-grid-views.reducer';
import { MepGridViewsEffects } from './+state/mep-grid-views.effects';
import { MepGridViewsFacade } from './+state/mep-grid-views.facade';
import { MepGridViewsConfig } from './config/mep-grid-views.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromMepGridViews.MEP_GRID_VIEWS_FEATURE_KEY, fromMepGridViews.mepGridViewsReducer),
    EffectsModule.forFeature([MepGridViewsEffects]),
  ],
  providers: [MepGridViewsFacade],
})
export class LivecountMepGridViewsDataAccessModule {
  static forRoot(config: MepGridViewsConfig): ModuleWithProviders<LivecountMepGridViewsDataAccessModule> {
    return {
      ngModule: LivecountMepGridViewsDataAccessModule,
      providers: [{ provide: MepGridViewsConfig, useValue: config }],
    };
  }
}

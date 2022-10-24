import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromViews from './+state/views.reducer';
import { ViewsEffects } from './+state/views.effects';
import { ViewsFacade } from './+state/views.facade';
import { ViewsConfig } from './config/views.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromViews.VIEWS_FEATURE_KEY, fromViews.reducer),
    EffectsModule.forFeature([ViewsEffects]),
  ],
  providers: [ViewsFacade],
})
export class SharedViewsDataAccessModule {
  static forRoot(config: ViewsConfig): ModuleWithProviders<SharedViewsDataAccessModule> {
    return {
      ngModule: SharedViewsDataAccessModule,
      providers: [{ provide: ViewsConfig, useValue: config }],
    };
  }
}

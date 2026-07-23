import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkBreakdownStructuresConfig } from './config/work-breakdown-structures.config';
import { StoreModule } from '@ngrx/store';
import { initialStateWbsItems, wbsItemsReducer } from './+state/wbs-items.reducer';
import { WBSITEMS_FEATURE_KEY } from './+state/wbs-items-state.interface';
import { EffectsModule } from '@ngrx/effects';
import { WbsItemsEffects } from './+state/wbs-items.effects';
import { WbsItemsFacade } from './+state/wbs-items.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(WBSITEMS_FEATURE_KEY, wbsItemsReducer, { initialState: initialStateWbsItems }),
    EffectsModule.forFeature([WbsItemsEffects]),
  ],
  providers: [WbsItemsFacade],
})
export class SharedWorkBreakdownStructuresDataAccessModule {
  static forRoot(
    config: WorkBreakdownStructuresConfig
  ): ModuleWithProviders<SharedWorkBreakdownStructuresDataAccessModule> {
    return {
      ngModule: SharedWorkBreakdownStructuresDataAccessModule,
      providers: [{ provide: WorkBreakdownStructuresConfig, useValue: config }],
    };
  }
}

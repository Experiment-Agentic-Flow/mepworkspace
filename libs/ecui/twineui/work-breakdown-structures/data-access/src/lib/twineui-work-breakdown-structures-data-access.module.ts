import { ModuleWithProviders, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkBreakdownStructuresConfig } from './config/work-breakdown-structures.config';
import { StoreModule } from '@ngrx/store';
import { initialStateWbsItems, wbsItemsReducer, WBSITEMS_FEATURE_KEY } from './+state/wbs-items.reducer';
import { EffectsModule } from '@ngrx/effects';
import { WbsItemsEffects } from './+state/wbs-items.effects';
import { WbsItemsFacade } from './+state/wbs-items.facade';

@NgModule({
  imports: [CommonModule,
    StoreModule.forFeature(WBSITEMS_FEATURE_KEY, wbsItemsReducer, { initialState: initialStateWbsItems }),
    EffectsModule.forFeature([WbsItemsEffects])
  ],
  providers: [WbsItemsFacade]
})
export class TwineuiWorkBreakdownStructuresDataAccessModule {
  static forRoot(config: WorkBreakdownStructuresConfig): ModuleWithProviders<TwineuiWorkBreakdownStructuresDataAccessModule> {
    return {
      ngModule: TwineuiWorkBreakdownStructuresDataAccessModule,
      providers: [{ provide: WorkBreakdownStructuresConfig, useValue: config }]
    };
  }
}

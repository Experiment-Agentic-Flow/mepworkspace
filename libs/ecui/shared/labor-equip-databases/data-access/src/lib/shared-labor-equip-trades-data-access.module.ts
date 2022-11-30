import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LabEqDbsFacade } from './+state/labeqdb.facade';
import { StoreModule } from '@ngrx/store';
import { initialLabEqDbState, LABEQDBS_FEATURE_KEY, reducer } from './+state/labeqdb.reducer';
import { EffectsModule } from '@ngrx/effects';
import { LabEqDbsEffects } from './+state/labeqdb.effects';
import { LabEqTradeService } from './services/labeqtrade.service';
import { LaborEquipTradesConfig } from './config/labor-equip-trades.config';
@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(LABEQDBS_FEATURE_KEY, reducer, { initialState: initialLabEqDbState }),
    EffectsModule.forFeature([LabEqDbsEffects]),
  ],
  providers: [LabEqDbsFacade, LabEqTradeService],
  exports: [],
})
export class SharedLabEqTradesDataAccessModule {
  static forRoot(config: LaborEquipTradesConfig): ModuleWithProviders<SharedLabEqTradesDataAccessModule> {
    return {
      ngModule: SharedLabEqTradesDataAccessModule,
      providers: [{ provide: LaborEquipTradesConfig, useValue: config }],
    };
  }
}

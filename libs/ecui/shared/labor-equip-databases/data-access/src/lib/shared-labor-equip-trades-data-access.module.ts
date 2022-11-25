import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LabEqTradesFacade } from './+state/labeqtrades.facade';
import { StoreModule } from '@ngrx/store';
import { initialLabEqTradesState, LABEQTRADES_FEATURE_KEY, LabEqTradesReducer } from './+state/labeqtrades.reducer';
import { EffectsModule } from '@ngrx/effects';
import { LabEqTradesEffects } from './+state/labeqtrades.effects';
import { LabEqTradeService } from './services/labeqtrade.service';
import { LaborEquipTradesConfig } from './config/labor-equip-trades.config';
//import { LabEqDbDto } from './models/dto/labeqdbdto';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(LABEQTRADES_FEATURE_KEY, LabEqTradesReducer, { initialState: initialLabEqTradesState }),
    EffectsModule.forFeature([LabEqTradesEffects]),
  ],
  providers: [
    LabEqTradesFacade, LabEqTradesService,
  ],
  exports: []
})
export class SharedLabEqTradesDataAccessModule {
  static forRoot(config: LaborEquipTradesConfig): ModuleWithProviders<SharedLabEqTradesDataAccessModule> {
    return {
      ngModule: SharedLabEqTradesDataAccessModule,
      providers: [{ provide: LaborEquipTradesConfig, useValue: config }],
    };
  }
}

import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LabEqDbsFacade } from './+state/labeqdb.facade';
import { LabEqTradesFacade } from './+state/labeqtrades.facade';
import { StoreModule } from '@ngrx/store';
import { initialLabEqDbState, LABEQDBS_FEATURE_KEY, LabEqDbsReducer } from './+state/labeqdb.reducer';
import { initialLabEqTradesState, LABEQTRADES_FEATURE_KEY, LabEqTradesReducer } from './+state/labeqtrades.reducer';
import { EffectsModule } from '@ngrx/effects';
import { LabEqDbsEffects } from './+state/labeqdb.effects';
import { LabEqTradesEffects } from './+state/labeqtrades.effects';
import { LaborEquipDatabasesConfig } from './config/labor-equip-databases.config';
import { LabEqDbService } from './services/labeqdbs.service';
import { LabEqTradesService } from './services/labeqtrades.service';
import { LaborEquipTradesConfig } from './config/labor-equip-trades.config';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(LABEQDBS_FEATURE_KEY, LabEqDbsReducer, { initialState: initialLabEqDbState }),
    EffectsModule.forFeature([LabEqDbsEffects]),
    StoreModule.forFeature(LABEQTRADES_FEATURE_KEY, LabEqTradesReducer, { initialState: initialLabEqTradesState }),
    EffectsModule.forFeature([LabEqTradesEffects]),
  ],
  providers: [LabEqDbsFacade, LabEqDbService, LabEqTradesFacade, LabEqTradesService]
})
export class SharedLabEqDbDataAccessModule {
  static forRoot(config: LaborEquipDatabasesConfig): ModuleWithProviders<SharedLabEqDbDataAccessModule> {
    return {
      ngModule: SharedLabEqDbDataAccessModule,
      providers: [{ provide: LaborEquipDatabasesConfig, useValue: config }]
    };
  }
}
export class SharedLabEqTradesDataAccessModule {
  static forRoot(config: LaborEquipTradesConfig): ModuleWithProviders<SharedLabEqTradesDataAccessModule> {
    return {
      ngModule: SharedLabEqTradesDataAccessModule,
      providers: [{ provide: LaborEquipTradesConfig, useValue: config }]
    };
  }
}

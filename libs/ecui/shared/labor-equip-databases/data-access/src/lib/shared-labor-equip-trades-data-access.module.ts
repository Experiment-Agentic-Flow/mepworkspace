import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
//import { LabEqDbsFacade } from './+state/labeqdb.facade';
import { LabEqTradesFacade } from './+state/labeqtrades.facade';
import { StoreModule } from '@ngrx/store';
import { initialLabEqTradesState, LABEQTRADES_FEATURE_KEY, LabEqTradesReducer } from './+state/labeqtrades.reducer';
import { EffectsModule } from '@ngrx/effects';
//import { LabEqDbsEffects } from './+state/labeqdb.effects';
import { LabEqTradesEffects } from './+state/labeqtrades.effects';
//import { LaborEquipDatabasesConfig } from './config/labor-equip-databases.config';
//import { LabEqDbService } from './services/labeqdbs.service';
import { LabEqTradesService } from './services/labeqtrades.service';
import { LaborEquipTradesConfig } from './config/labor-equip-trades.config';
//import { LabEqDbDto } from './models/dto/labeqdbdto';
import { LabEqTradeDto } from './models/dto/labeqtradedto';
import { LabEqCrewDto } from './models/dto/labeqcrewdto';
import { LabEqRateTableDto } from './models/dto/labeqratetabledto';
import { LabEqBlendedRateTableDto } from './models/dto/labeqblendedratetabledto';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(LABEQTRADES_FEATURE_KEY, LabEqTradesReducer, { initialState: initialLabEqTradesState }),
    EffectsModule.forFeature([LabEqTradesEffects])
  ],
  providers: [
    LabEqTradesFacade, LabEqTradesService,
  ],
  exports: [
    LabEqTradeDto, LabEqRateTableDto, LabEqCrewDto, LabEqBlendedRateTableDto
  ]
})
export class SharedLabEqTradesDataAccessModule {
  static forRoot(config: LaborEquipTradesConfig): ModuleWithProviders<SharedLabEqTradesDataAccessModule> {
    return {
      ngModule: SharedLabEqTradesDataAccessModule,
      providers: [{ provide: LaborEquipTradesConfig, useValue: config }]
    };
  }
}

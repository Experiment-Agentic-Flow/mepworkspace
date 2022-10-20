import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { initialLabEqDbState, LABEQDBS_FEATURE_KEY, LabEqDbsReducer } from './+state/labeqdb.reducer';
import { EffectsModule } from '@ngrx/effects';
import { LabEqDbsEffects } from './+state/labeqdb.effects';
import { LabEqDbsFacade } from './+state/labeqdb.facade';
import { LaborEquipDatabasesConfig } from './config/labor-equip-databases.config';
import { LabEqDbService } from './services/labeqdbs.service';
import { LabEqDbDto } from './models/dto/labeqdbdto';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(LABEQDBS_FEATURE_KEY, LabEqDbsReducer, { initialState: initialLabEqDbState }),
    EffectsModule.forFeature([LabEqDbsEffects])
  ],
  providers: [
    LabEqDbsFacade, LabEqDbService,
  ],
  exports: [
    LabEqDbService, LabEqDbDto
  ]
})
export class SharedLabEqDbDataAccessModule {
  static forRoot(config: LaborEquipDatabasesConfig): ModuleWithProviders<SharedLabEqDbDataAccessModule> {
    return {
      ngModule: SharedLabEqDbDataAccessModule,
      providers: [{ provide: LaborEquipDatabasesConfig, useValue: config }]
    };
  }
}

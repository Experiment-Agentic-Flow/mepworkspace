import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LabEqDbsFacade } from './+state/labeqdb.facade';
import { StoreModule } from '@ngrx/store';
import { initialLabEqDbState, LABEQDBS_FEATURE_KEY, LabEqDbsReducer } from './+state/labeqdb.reducer';
import { EffectsModule } from '@ngrx/effects';
import { LabEqDbsEffects } from './+state/labeqdb.effects';
import { CostLibraryConfig } from '@hcworkspace/ecui/cost-library/data-access';
import { SharedLabEqDbDataAccessModule } from 'libs/ecui/shared/labor-equip-databases/data-access/src';

@NgModule({
  imports: [
    CommonModule,
    SharedLabEqDbDataAccessModule,
    StoreModule.forFeature(LABEQDBS_FEATURE_KEY, LabEqDbsReducer, { initialState: initialLabEqDbState }),
    EffectsModule.forFeature([LabEqDbsEffects])
  ],
  providers: [LabEqDbsFacade]

})
export class TwineuiLabEqDbDataAccessModule {
  static forRoot(config: CostLibraryConfig): ModuleWithProviders<TwineuiLabEqDbDataAccessModule> {
    return {
      ngModule: TwineuiLabEqDbDataAccessModule,
      providers: [{ provide: CostLibraryConfig, useValue: config }]
    };
  }
}

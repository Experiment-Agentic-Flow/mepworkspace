import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LabEqDbsFacade } from './+state/labeqdb.facade';
import { StoreModule } from '@ngrx/store';
import { initialLabEqDbState, LABEQDBS_FEATURE_KEY, LabEqDbsReducer } from './+state/labeqdb.reducer';
import { EffectsModule } from '@ngrx/effects';
import { LabEqDbsEffects } from './+state/labeqdb.effects';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library/data-access';
import { LabEqDbService } from './services/labeqdbs.service';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(LABEQDBS_FEATURE_KEY, LabEqDbsReducer, { initialState: initialLabEqDbState }),
    EffectsModule.forFeature([LabEqDbsEffects])
  ],
  providers: [LabEqDbsFacade, LabEqDbService]

})
export class SharedLabEqDbDataAccessModule {
  static forRoot(config: CostLibraryConfig): ModuleWithProviders<SharedLabEqDbDataAccessModule> {
    return {
      ngModule: SharedLabEqDbDataAccessModule,
      providers: [{ provide: CostLibraryConfig, useValue: config }]
    };
  }
}

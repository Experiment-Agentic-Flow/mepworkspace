import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { AssembliesFacade } from './+state/assemblies/assemblies.facade'
import { SystemwbsesFacade } from './+state/systemwbses/systemwbses.facade'
import { AssembliesEffects } from './+state/assemblies/assemblies.effects'
import * as fromAssemblies from './+state/assemblies/assemblies.reducer';
import {
  SYSTEMWBSES_FEATURE_KEY,
  initialSystemWbsesState as systemwbsesInitialState,
  systemwbsesReducer
} from './+state/systemwbses/systemwbses.reducer';
import { SystemwbsesEffects } from './+state/systemwbses/systemwbses.effects';
import {
  COSTLIBRARIES_FEATURE_KEY,
  initialState as costlibrariesInitialState,
  costLibrariesReducer
} from './+state/costlibraries/costlibraries.reducer';
import { CostLibrariesEffects } from './+state/costlibraries/costlibraries.effects';
import { CostLibrariesFacade } from './+state/costlibraries/costlibraries.facade';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  imports: [CommonModule, HttpClientModule, StoreModule.forFeature(COSTLIBRARIES_FEATURE_KEY, costLibrariesReducer, { initialState: costlibrariesInitialState }),
    EffectsModule.forFeature([CostLibrariesEffects]), 
    StoreModule.forFeature(fromAssemblies.ASSEMBLIES_FEATURE_KEY, fromAssemblies.reducer),
    EffectsModule.forFeature([AssembliesEffects]),
    StoreModule.forFeature(SYSTEMWBSES_FEATURE_KEY, systemwbsesReducer, { initialState: systemwbsesInitialState }),
    EffectsModule.forFeature([SystemwbsesEffects])],
    providers: [CostLibrariesFacade, AssembliesFacade, SystemwbsesFacade]

})
export class SharedCostLibraryDataAccessModule {
  static forRoot(config: CostLibraryConfig): ModuleWithProviders<SharedCostLibraryDataAccessModule> {
    return {
      ngModule: SharedCostLibraryDataAccessModule,
      providers: [{ provide: CostLibraryConfig, useValue: config }]
    };
  }
}
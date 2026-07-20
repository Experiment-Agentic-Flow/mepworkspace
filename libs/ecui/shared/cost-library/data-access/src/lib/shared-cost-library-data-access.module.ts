import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { AssembliesFacade } from './+state/assemblies/assemblies.facade';
import { AssembliesEffects } from './+state/assemblies/assemblies.effects';
import { ASSEMBLIES_FEATURE_KEY } from './+state/assemblies/assemblies-state.interface';
import { reducer as assembliesReducer } from './+state/assemblies/assemblies.reducer';
import {
  COSTLIBRARIES_FEATURE_KEY,
  initialState as costlibrariesInitialState,
  costLibrariesReducer,
} from './+state/costlibraries/costlibraries.reducer';
import { CostLibrariesEffects } from './+state/costlibraries/costlibraries.effects';
import { CostLibrariesFacade } from './+state/costlibraries/costlibraries.facade';
import { CostLibraryConfig } from '@hcworkspace/ecui/shared/cost-library-service/data-access';
import { HttpClientModule } from '@angular/common/http';

@NgModule({
  imports: [
    CommonModule,
    HttpClientModule,
    StoreModule.forFeature(COSTLIBRARIES_FEATURE_KEY, costLibrariesReducer, {
      initialState: costlibrariesInitialState,
    }),
    EffectsModule.forFeature([CostLibrariesEffects]),
    StoreModule.forFeature(ASSEMBLIES_FEATURE_KEY, assembliesReducer),
    EffectsModule.forFeature([AssembliesEffects]),
  ],
  providers: [CostLibrariesFacade, AssembliesFacade],
})
export class SharedCostLibraryDataAccessModule {
  static forRoot(config: CostLibraryConfig): ModuleWithProviders<SharedCostLibraryDataAccessModule> {
    return {
      ngModule: SharedCostLibraryDataAccessModule,
      providers: [{ provide: CostLibraryConfig, useValue: config }],
    };
  }
}

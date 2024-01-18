import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { HcuiTakeoffCoreDataAccessModule, clearTakeoffFeatureState } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AssemblyTakeoffEffects } from './+state/assembly-takeoff.effects';
import { assemblyTakeoffReducer, ASSEMBLY_TAKEOFF_FEATURE_KEY, initialState } from './+state/assembly-takeoff.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ASSEMBLY_TAKEOFF_FEATURE_KEY, assemblyTakeoffReducer, {
      metaReducers: [clearTakeoffFeatureState],
    }),
    EffectsModule.forFeature([AssemblyTakeoffEffects]),
    HcuiTakeoffCoreDataAccessModule
  ],
})
export class HcuiTakeoffAssembliesDataAccessModule {
  
}

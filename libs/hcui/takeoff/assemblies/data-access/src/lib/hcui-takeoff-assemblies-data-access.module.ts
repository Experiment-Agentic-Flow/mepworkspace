import { CommonModule } from '@angular/common';
import { ModuleWithProviders, NgModule } from '@angular/core';
import { clearTakeoffFeatureState } from '@hcworkspace/hcui/takeoff/shared/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AssemblyTakeoffEffects } from './+state/assembly-takeoff.effects';
import { assemblyTakeoffReducer, ASSEMBLY_TAKEOFF_FEATURE_KEY, initialState } from './+state/assembly-takeoff.reducer';
import { AssemblyTakeoffConfig } from '@hcworkspace/hcui/takeoff/assemblies/data-access';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ASSEMBLY_TAKEOFF_FEATURE_KEY, assemblyTakeoffReducer, {
      metaReducers: [clearTakeoffFeatureState],
    }),
    EffectsModule.forFeature([AssemblyTakeoffEffects]),
  ],
})
export class HcuiTakeoffAssembliesDataAccessModule {
  static forRoot(config: AssemblyTakeoffConfig): ModuleWithProviders<HcuiTakeoffAssembliesDataAccessModule> {
    return {
      ngModule: HcuiTakeoffAssembliesDataAccessModule,
      providers: [{ provide: AssemblyTakeoffConfig, useValue: config }],
    };
  }
}

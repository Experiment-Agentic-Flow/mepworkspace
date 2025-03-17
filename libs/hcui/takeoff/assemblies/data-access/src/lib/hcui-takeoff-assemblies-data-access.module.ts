import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { clearTakeoffFeatureState } from '@hcworkspace/hcui/takeoff/core/data-access';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AssemblyTakeoffEffects } from './+state/assembly-takeoff.effects';
import { assemblyTakeoffReducer, ASSEMBLY_TAKEOFF_FEATURE_KEY } from './+state/assembly-takeoff.reducer';
import { AssembliesTakeoffApiService } from './api-service/assemblies-takeoff-api.service';
import { AssembliesTakeoffApi } from '@hcworkspace/hcui/takeoff/assemblies/api';
import { AssemblyFacade } from './+state/assembly/assembly.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ASSEMBLY_TAKEOFF_FEATURE_KEY, assemblyTakeoffReducer, {
      metaReducers: [clearTakeoffFeatureState],
    }),
    EffectsModule.forFeature([AssemblyTakeoffEffects]),
  ],
  providers: [
    AssemblyFacade,
    { provide: AssembliesTakeoffApi , useExisting: AssembliesTakeoffApiService  }
  ],
})
export class HcuiTakeoffAssembliesDataAccessModule {
  
}

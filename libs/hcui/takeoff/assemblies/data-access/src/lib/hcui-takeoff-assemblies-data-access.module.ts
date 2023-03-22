import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { AssemblyTakeoffEffects } from './+state/assembly-takeoff.effects';
import { assemblyTakeoffReducer, ASSEMBLY_TAKEOFF_FEATURE_KEY, initialState } from './+state/assembly-takeoff.reducer';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(ASSEMBLY_TAKEOFF_FEATURE_KEY, assemblyTakeoffReducer, {
      initialState: initialState,
    }),
    EffectsModule.forFeature([AssemblyTakeoffEffects]),
  ],
})
export class HcuiTakeoffAssembliesDataAccessModule {}

import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { EffectsModule } from '@ngrx/effects';
import { LibraryTakeoffEffects } from './+state/library-takeoff.effects';

@NgModule({
  imports: [CommonModule, EffectsModule.forFeature([LibraryTakeoffEffects])],
})
export class HcuiTakeoffLibraryDataAccessModule {}

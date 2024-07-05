import { TypicalsEffects } from './+state/typicals.effects';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { NgModule } from '@angular/core';

@NgModule({
  imports: [CommonModule, EffectsModule.forFeature([TypicalsEffects])],
})
export class HcuiTypicalsDataAccessModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromHangers from './+state/hangers.reducer';
import { HangersEffects } from './+state/hangers-initialize.effects';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromHangers.HANGERS_FEATURE_KEY, fromHangers.reducer),
    EffectsModule.forFeature([HangersEffects])
  ]
})
export class HangersDataAccesModule {}

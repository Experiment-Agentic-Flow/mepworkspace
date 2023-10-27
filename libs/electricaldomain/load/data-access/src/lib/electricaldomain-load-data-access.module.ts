import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromLoad from './+state/load.reducer';
import { LoadEffects } from './+state/load.effects';
import { LoadFacade } from './+state/load.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromLoad.LOAD_FEATURE_KEY, fromLoad.loadReducer),
    EffectsModule.forFeature([LoadEffects]),
  ],
  providers: [LoadFacade],
})
export class ElectricaldomainLoadDataAccessModule {}

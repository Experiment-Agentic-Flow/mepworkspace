import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromSinglelinediagram from './+state/singlelinediagram.reducer';
import { SinglelinediagramEffects } from './+state/singlelinediagram.effects';
import { SinglelinediagramFacade } from './+state/singlelinediagram.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(
      fromSinglelinediagram.SINGLELINEDIAGRAM_FEATURE_KEY,
      fromSinglelinediagram.singlelinediagramReducer
    ),
    EffectsModule.forFeature([SinglelinediagramEffects]),
  ],
  providers: [SinglelinediagramFacade],
})
export class ElectricaldomainSinglelinediagramDataAccessModule {}

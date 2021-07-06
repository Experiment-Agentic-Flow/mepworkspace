import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import * as fromSymbolPoints from './+state/symbol-points/symbol-points.reducer';
import { SymbolPointsEffects } from './+state/symbol-points/symbol-points.effects';
import { SymbolPointsFacade } from './+state/symbol-points/symbol-points.facade';

@NgModule({
  imports: [
    CommonModule,
    StoreModule.forFeature(fromSymbolPoints.SYMBOL_POINTS_FEATURE_KEY, fromSymbolPoints.reducer),
    EffectsModule.forFeature([SymbolPointsEffects]),
  ],
  providers: [SymbolPointsFacade],
})
export class SharedSymbolPointsDataAccessModule {}
